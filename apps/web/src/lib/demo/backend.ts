import type { Suggestion, SuggestionTask } from '../ai';
import type { Branch, Department, Station } from '../organization';
import type { DirectoryPerson, Invitation } from '../people';
import type { BrowserSession } from '../session';
import type { SupportTeamDetail } from '../teams';
import type { Ticket, TicketPriority, TicketStatus } from '../tickets';
import { DEMO_PASSWORD } from './config';
import {
  createSeed,
  DEMO_PERMISSIONS,
  preparedAnswers,
  type DemoLanguage,
  type DemoState,
  type DemoTicket,
} from './seed';

/**
 * Stands in for the platform in the demo build. It answers the same routes
 * with the same shapes, applies the same permissions, and keeps everything in
 * this browser: nothing a visitor writes leaves their computer.
 */

const STATE_KEY = 'helpdesk-demo';
const SESSION_KEY = 'helpdesk-demo-session';
/** After a day "42 minutes ago" is no longer a believable morning. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  open: ['in_progress', 'closed'],
  in_progress: ['resolved', 'open'],
  resolved: ['closed', 'open'],
  closed: [],
};

class Refusal extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

// Storage can be blocked. The demo then lives until the page is reloaded.
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
  }
}

function language(): DemoLanguage {
  return document.documentElement.lang.startsWith('en') ? 'en' : 'es';
}

function say(es: string, en: string): string {
  return language() === 'es' ? es : en;
}

function loadState(): DemoState {
  try {
    const stored = JSON.parse(read(STATE_KEY) ?? 'null') as DemoState | null;
    if (
      stored &&
      stored.language === language() &&
      Date.now() - Date.parse(stored.createdAt) < MAX_AGE_MS
    ) {
      return stored;
    }
  } catch {
    // Unreadable data is replaced by a fresh example below.
  }
  const fresh = createSeed(language());
  saveState(fresh);
  return fresh;
}

function saveState(state: DemoState) {
  write(STATE_KEY, JSON.stringify(state));
}

/** Puts the example back the way it started. The visitor stays signed in. */
export function resetDemo() {
  write(STATE_KEY, null);
}

function newId(): string {
  return `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function notFound(): never {
  throw new Refusal(404, say('No se encontró.', 'Not found.'));
}

function forbidden(): never {
  throw new Refusal(
    403,
    say('Tu rol no permite hacer esto.', 'Your role does not allow this.'),
  );
}

function notInDemo(): never {
  throw new Refusal(
    403,
    say(
      'Esto no se puede hacer en la demo.',
      'This is not available in the demo.',
    ),
  );
}

function sessionFor(person: DirectoryPerson, state: DemoState): BrowserSession {
  const role = person.roleTemplate ?? 'requester';
  return {
    accessToken: person.userId,
    expiresInSeconds: 900,
    permissions: DEMO_PERMISSIONS[role] ?? DEMO_PERMISSIONS['requester'],
    organizationId: state.organization.organizationId,
    user: {
      id: person.userId,
      email: person.email,
      roles: [role === 'owner' ? 'admin' : role === 'agent' ? 'agent' : 'user'],
    },
  };
}

interface Call {
  method: string;
  path: string[];
  query: URLSearchParams;
  body: Record<string, unknown>;
  state: DemoState;
  person: DirectoryPerson;
  allows(permission: string): boolean;
}

function session(call: Omit<Call, 'person' | 'allows'>): unknown {
  const { path, body, state } = call;
  const people = state.people.filter(({ status }) => status === 'active');
  switch (path[1]) {
    case 'login': {
      const person = people.find(({ email }) => email === body['email']);
      if (!person || body['password'] !== DEMO_PASSWORD) {
        throw new Refusal(401, 'Invalid credentials');
      }
      write(SESSION_KEY, person.userId);
      return sessionFor(person, state);
    }
    case 'refresh':
    case 'organization': {
      const person = people.find(({ userId }) => userId === read(SESSION_KEY));
      if (!person) throw new Refusal(401, 'No session');
      return sessionFor(person, state);
    }
    case 'logout':
      write(SESSION_KEY, null);
      return {};
    default:
      return notInDemo();
  }
}

function canSee(call: Call, { ticket }: DemoTicket): boolean {
  return (
    call.allows('tickets.read_all') || ticket.requesterId === call.person.userId
  );
}

function record(entry: DemoTicket, action: string, detail: string | null) {
  const createdAt = new Date().toISOString();
  entry.history.push({ action, detail, createdAt });
  entry.ticket.updatedAt = createdAt;
}

function tickets(call: Call): unknown {
  const { method, path, query, body, state, person } = call;

  if (path[1] === 'branches') {
    if (path[3] === 'stations') {
      return state.stations
        .filter((s) => s.branchId === path[2] && s.status === 'active')
        .map(({ stationId, code, name, area }) => ({
          id: stationId,
          code,
          name,
          area,
        }));
    }
    return state.branches
      .filter(({ status }) => status === 'active')
      .map(({ branchId, code, name }) => ({ id: branchId, code, name }));
  }

  if (path.length === 1) {
    if (method === 'POST') {
      const createdAt = new Date().toISOString();
      const ticket: Ticket = {
        id: newId(),
        title: String(body['title']),
        description: String(body['description']),
        status: 'open',
        priority: (body['priority'] as TicketPriority) ?? 'medium',
        category: null,
        requesterId: person.userId,
        assigneeId: null,
        branchId: (body['branchId'] as string) ?? null,
        operationalStationId: (body['stationId'] as string) ?? null,
        assignedTeamId: null,
        createdAt,
        updatedAt: createdAt,
      };
      state.tickets.unshift({
        ticket,
        comments: [],
        history: [{ action: 'created', detail: null, createdAt }],
      });
      return ticket;
    }
    const team = query.get('assignedTeamId');
    const status = query.get('status');
    const items = state.tickets
      .filter((entry) => canSee(call, entry))
      .map(({ ticket }) => ticket)
      .filter((ticket) => !status || ticket.status === status)
      .filter(
        (ticket) =>
          !team ||
          ticket.assignedTeamId === team ||
          ticket.requesterId === person.userId,
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { items, total: items.length };
  }

  const entry = state.tickets.find(({ ticket }) => ticket.id === path[1]);
  if (!entry || !canSee(call, entry)) return notFound();
  const seesInternal = call.allows('tickets.note_internal');

  if (path.length === 2) {
    return {
      ticket: entry.ticket,
      comments: entry.comments.filter((c) => seesInternal || !c.internal),
      history: entry.history.filter(
        (h) => seesInternal || h.detail !== 'internal',
      ),
    };
  }

  switch (path[2]) {
    case 'comments': {
      const comment = {
        id: newId(),
        authorId: person.userId,
        body: String(body['body']),
        internal: false,
        createdAt: new Date().toISOString(),
      };
      entry.comments.push(comment);
      record(entry, 'comment_added', 'public');
      return comment;
    }
    case 'status': {
      const next = body['status'] as TicketStatus;
      const from = entry.ticket.status;
      const confirmsOwn =
        entry.ticket.requesterId === person.userId &&
        from === 'resolved' &&
        next === 'closed';
      if (!call.allows('tickets.change_status') && !confirmsOwn) forbidden();
      if (!TRANSITIONS[from].includes(next)) {
        throw new Refusal(
          409,
          say(
            'El pedido ya cambió de estado.',
            'The request already changed status.',
          ),
        );
      }
      entry.ticket.status = next;
      record(entry, 'status_changed', `${from} -> ${next}`);
      return entry.ticket;
    }
    case 'priority': {
      if (!call.allows('tickets.change_status')) forbidden();
      const from = entry.ticket.priority;
      const to = body['priority'] as TicketPriority;
      if (from !== to) {
        entry.ticket.priority = to;
        record(entry, 'priority_changed', `${from} -> ${to}`);
      }
      return entry.ticket;
    }
    case 'assignee': {
      const assigneeId = (body['assigneeId'] as string) ?? null;
      const needed =
        assigneeId === person.userId
          ? 'tickets.assign_self'
          : 'tickets.assign_agent';
      if (!call.allows(needed)) forbidden();
      const assignee = state.people.find((p) => p.userId === assigneeId);
      if (
        assigneeId &&
        (assignee?.status !== 'active' || assignee.roleTemplate === 'requester')
      ) {
        throw new Refusal(
          422,
          say(
            'Esa persona no puede tomar pedidos.',
            'That person cannot take requests.',
          ),
        );
      }
      entry.ticket.assigneeId = assigneeId;
      record(entry, 'assigned', assigneeId ?? 'unassigned');
      return entry.ticket;
    }
    case 'team': {
      if (!call.allows('tickets.assign_agent')) forbidden();
      entry.ticket.assignedTeamId = (body['teamId'] as string) ?? null;
      record(entry, 'assigned', null);
      return entry.ticket;
    }
    default:
      return notFound();
  }
}

function ai(call: Call): unknown {
  const { method, path, body, state, person } = call;
  if (!call.allows('tickets.note_internal')) forbidden();
  if (path[1] === 'provider') return { id: 'demo', model: 'demo' };
  if (method === 'GET') return [];

  const task = body['task'] as SuggestionTask;
  const answers = preparedAnswers(path[2], state.language);
  if (!answers) {
    throw new Refusal(
      404,
      say(
        'En la demo, Helpi solo tiene respuestas para los pedidos de ejemplo.',
        'In the demo, Helpi only has answers for the example requests.',
      ),
    );
  }
  const suggestion: Suggestion = {
    id: newId(),
    ticketId: path[2],
    task,
    output: answers[task],
    provider: 'demo',
    model: 'demo',
    usage: null,
    latencyMs: 0,
    contextHash: '',
    requestedBy: person.userId,
    createdAt: new Date().toISOString(),
  };
  return suggestion;
}

/** Applies only the fields a request actually sent. */
function patch<T extends object>(
  target: T | undefined,
  body: Record<string, unknown>,
  fields: Array<keyof T & string>,
): T {
  if (!target) return notFound();
  for (const field of fields) {
    if (body[field] !== undefined) {
      target[field] = body[field] as T[typeof field];
    }
  }
  return target;
}

function requireFreeCode(taken: Array<{ code: string }>, code: string) {
  if (taken.some((entry) => entry.code === code)) {
    throw new Refusal(
      409,
      say('Ese código ya está en uso.', 'That code is already in use.'),
    );
  }
}

function withoutMembers({ teamId, code, name, status }: SupportTeamDetail) {
  return { teamId, code, name, status };
}

function teams(call: Call): unknown {
  const { method, path, body, state, person } = call;
  if (path[2] === 'mine') {
    return state.teams
      .filter(
        (team) =>
          team.status === 'active' &&
          team.memberUserIds.includes(person.userId),
      )
      .map(withoutMembers);
  }
  if (method !== 'GET' && !call.allows('teams.manage')) forbidden();
  if (path.length === 2) {
    if (method === 'GET') return state.teams.map(withoutMembers);
    const code = String(body['code']);
    requireFreeCode(state.teams, code);
    const team: SupportTeamDetail = {
      teamId: newId(),
      code,
      name: String(body['name']),
      status: 'active',
      memberUserIds: [],
      branchIds: [],
    };
    state.teams.push(team);
    return withoutMembers(team);
  }
  const team = state.teams.find(({ teamId }) => teamId === path[2]);
  if (!team) return notFound();
  if (path[3] === 'members') {
    team.memberUserIds = body['userIds'] as string[];
  } else if (path[3] === 'branches') {
    team.branchIds = body['branchIds'] as string[];
  } else if (method === 'PATCH') {
    return withoutMembers(patch(team, body, ['name', 'status']));
  }
  return team;
}

function organization(call: Call): unknown {
  const { method, path, body, state, person } = call;
  const current = state.organization;

  if (path[1] === 'mine') {
    return {
      organizations: [{ ...current, roleTemplate: person.roleTemplate }],
    };
  }
  if (path[1] === 'teams') return teams(call);
  if (path[1] === 'current') {
    if (method === 'PATCH') {
      if (!call.allows('organization.update')) forbidden();
      current.name = String(body['name']);
    }
    return { ...current, viewerIsOwner: person.roleTemplate === 'owner' };
  }
  if (method === 'GET' && !call.allows('branches.read')) forbidden();
  if (method === 'POST' && !call.allows('branches.create')) forbidden();
  if (method === 'PATCH' && !call.allows('branches.update')) forbidden();

  if (path[1] === 'departments') {
    const found = state.departments.find((d) => d.departmentId === path[2]);
    return patch(found, body, ['name', 'status']);
  }
  if (path[1] === 'stations') {
    const found = state.stations.find((s) => s.stationId === path[2]);
    return patch(found, body, ['name', 'status', 'area', 'responsibleUserId']);
  }
  if (path[1] !== 'branches') return notInDemo();

  const branchId = path[2];
  if (!branchId) {
    if (method === 'GET') return state.branches;
    const code = String(body['code']);
    requireFreeCode(state.branches, code);
    const branch: Branch = {
      branchId: newId(),
      code,
      name: String(body['name']),
      status: 'active',
      timezone: null,
      address: (body['address'] as string) ?? null,
    };
    state.branches.push(branch);
    return branch;
  }
  if (path[3] === 'structure') {
    return {
      departments: state.departments.filter((d) => d.branchId === branchId),
      stations: state.stations.filter((s) => s.branchId === branchId),
    };
  }
  if (path[3] === 'departments') {
    const department: Department = {
      departmentId: newId(),
      branchId,
      name: String(body['name']),
      status: 'active',
    };
    state.departments.push(department);
    return department;
  }
  if (path[3] === 'stations') {
    const code = String(body['code']);
    requireFreeCode(
      state.stations.filter((s) => s.branchId === branchId),
      code,
    );
    const station: Station = {
      stationId: newId(),
      branchId,
      code,
      name: String(body['name']),
      area: (body['area'] as string) ?? null,
      responsibleUserId: (body['responsibleUserId'] as string) ?? null,
      status: 'active',
    };
    state.stations.push(station);
    return station;
  }
  return patch(
    state.branches.find((b) => b.branchId === branchId),
    body,
    ['name', 'status', 'timezone', 'address'],
  );
}

function invitations(call: Call): unknown {
  const { method, path, query, body, state, person } = call;
  if (!call.allows('people.invite')) forbidden();
  if (path[3] === 'revoke') {
    const found = state.invitations.find(({ id }) => id === path[2]);
    return patch(found, { status: 'revoked' }, ['status']);
  }
  if (path.length > 2) return notInDemo();
  if (method === 'GET') {
    const status = query.get('status');
    return state.invitations.filter((i) => !status || i.status === status);
  }
  const invitation: Invitation = {
    id: newId(),
    inviteeEmail: String(body['inviteeEmail']),
    roleTemplate: String(body['roleTemplate']),
    status: 'pending',
    expired: false,
    invitedByUserId: person.userId,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    acceptedByUserId: null,
    acceptedAt: null,
    createdAt: new Date().toISOString(),
  };
  state.invitations.unshift(invitation);
  return { ...invitation, code: 'DEMO-CASA-NORTE' };
}

function people(call: Call): unknown {
  const { method, path, query, body, state } = call;
  if (path[1] === 'invitations') return invitations(call);
  if (path[1] === 'import') return notInDemo();
  if (path[1] === 'role-templates') {
    return { roleTemplates: ['agent', 'requester'] };
  }
  if (path[1] === 'assignable') {
    return state.people
      .filter(({ status }) => status === 'active')
      .map(({ userId, displayName, email }) => ({
        userId,
        name: displayName,
        email,
      }));
  }
  if (!call.allows('people.read')) forbidden();
  if (path.length === 1) {
    const wanted = query.get('status') ?? 'active';
    return state.people.filter(
      ({ status }) => wanted === 'all' || status === wanted,
    );
  }

  const member = state.people.find(({ userId }) => userId === path[1]);
  if (!member) return notFound();
  const userId = member.userId;
  if (path[2] === 'branches') {
    if (method === 'PATCH') {
      if (!call.allows('branches.manage_members')) forbidden();
      state.memberBranches[userId] = body['branchIds'] as string[];
    }
    return { userId, branchIds: state.memberBranches[userId] ?? [] };
  }
  // The owner keeps the keys, so nobody can lock the demo from inside.
  if (member.roleTemplate === 'owner') return notInDemo();
  if (path[2] === 'role') {
    if (!call.allows('people.assign_roles')) forbidden();
    member.roleTemplate = String(body['roleTemplate']);
    return { userId, roleTemplate: member.roleTemplate, version: 1 };
  }
  if (path[2] === 'status') {
    if (!call.allows('people.suspend')) forbidden();
    member.status = body['status'] as DirectoryPerson['status'];
    return { userId, status: member.status, version: 1 };
  }
  return notFound();
}

const ROUTES: Record<string, (call: Call) => unknown> = {
  tickets,
  ai,
  organization,
  people,
};

function answer(url: string, init: RequestInit): unknown {
  const { pathname, searchParams } = new URL(url);
  const state = loadState();
  const base = {
    method: init.method ?? 'GET',
    path: pathname.split('/').filter(Boolean).map(decodeURIComponent),
    query: searchParams,
    body: init.body
      ? (JSON.parse(String(init.body)) as Record<string, unknown>)
      : {},
    state,
  };
  if (base.path[0] === 'session') return session(base);

  // Every client in this app sends its headers as a plain object.
  const headers = init.headers as Record<string, string> | undefined;
  const token = headers?.['authorization']?.slice('Bearer '.length);
  const person = state.people.find(
    ({ userId, status }) => userId === token && status === 'active',
  );
  const route = ROUTES[base.path[0]];
  if (!person) throw new Refusal(401, 'No session');
  if (!route) return notFound();

  const { permissions } = sessionFor(person, state);
  const result = route({
    ...base,
    person,
    allows: (permission) => permissions.includes(permission),
  });
  if (base.method !== 'GET') saveState(state);
  return result;
}

export async function demoFetch(
  url: string,
  init: RequestInit = {},
): Promise<Response> {
  try {
    return Response.json(answer(url, init));
  } catch (error) {
    if (error instanceof Refusal) {
      return Response.json(
        { message: error.message },
        { status: error.status },
      );
    }
    throw error;
  }
}
