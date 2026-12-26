import {
  assignTicket,
  changePriority,
  changeStatus,
  createTicket,
  getTicket,
  listTickets,
} from '../src/lib/tickets';
import { generateSuggestion, SUGGESTION_TASKS } from '../src/lib/ai';
import { resetDemo } from '../src/lib/demo/backend';
import { DEMO_PASSWORD, DEMO_ROLES } from '../src/lib/demo/config';
import { createSeed, preparedAnswers } from '../src/lib/demo/seed';
import { enUS } from '../src/lib/dictionaries/en-US';
import { changeMemberStatus, listPeople } from '../src/lib/people';
import {
  loginRequest,
  logoutRequest,
  refreshRequest,
} from '../src/lib/session';

jest.mock('../src/lib/demo/config', () => ({
  ...jest.requireActual('../src/lib/demo/config'),
  DEMO: true,
}));

// The one web class the backend uses that jsdom does not have.
beforeAll(() => {
  Object.assign(globalThis, {
    Response: {
      json: (body: unknown, { status = 200 } = {}) => ({
        ok: status < 400,
        status,
        json: async () => JSON.parse(JSON.stringify(body)),
      }),
    },
  });
});

const [owner, support, till] = DEMO_ROLES.map(({ email }) => email);
const signIn = (email: string) => loginRequest(email, DEMO_PASSWORD);

describe('the demo backend', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn(() => {
      throw new Error('the demo must not use the network');
    }) as unknown as typeof fetch;
  });

  it('remembers who is signed in, until they sign out', async () => {
    expect(await refreshRequest()).toBeNull();
    await signIn(support);
    expect((await refreshRequest())?.user.email).toBe(support);
    await logoutRequest();
    expect(await refreshRequest()).toBeNull();
  });

  it('refuses a wrong password', async () => {
    await expect(loginRequest(owner, 'nope')).rejects.toMatchObject({
      status: 401,
    });
  });

  it('shows the till only its own requests, without internal notes', async () => {
    const { accessToken, user } = await signIn(till);
    const mine = await listTickets(accessToken);
    expect(mine.items.length).toBeGreaterThan(0);
    expect(mine.items.every((t) => t.requesterId === user.id)).toBe(true);
    await expect(
      getTicket(accessToken, 'tickets-caja-2'),
    ).rejects.toMatchObject({ status: 404 });
    await expect(
      changeStatus(accessToken, mine.items[0].id, 'in_progress'),
    ).rejects.toMatchObject({ status: 403 });
    await expect(listPeople(accessToken)).rejects.toMatchObject({
      status: 403,
    });
    await expect(
      generateSuggestion(accessToken, mine.items[0].id, 'summary', 'es'),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('changes a priority for staff and writes it down', async () => {
    const id = 'tickets-caja-2';
    const { accessToken } = await signIn(support);
    await changePriority(accessToken, id, 'high');
    const { ticket, history } = await getTicket(accessToken, id);
    expect(ticket.priority).toBe('high');
    expect(history.at(-1)?.detail).toBe('urgent -> high');
  });

  it('assigns requests only to people who can take them', async () => {
    const { accessToken } = await signIn(owner);
    const id = 'posnet-caja-2';
    const given = await assignTicket(accessToken, id, 'demo-vale');
    expect(given.assigneeId).toBe('demo-vale');
    await expect(
      assignTicket(accessToken, id, 'demo-caro'),
    ).rejects.toMatchObject({ status: 422 });
    const caro = await signIn(till);
    await expect(
      assignTicket(caro.accessToken, id, caro.user.id),
    ).rejects.toMatchObject({ status: 403 });
  });

  it('carries a request from the till to support and back', async () => {
    const caro = await signIn(till);
    const { id } = await createTicket(caro.accessToken, {
      title: 'No abre el cajón',
      description: 'Se traba',
    });
    const nico = await signIn(support);
    await changeStatus(nico.accessToken, id, 'in_progress');
    await changeStatus(nico.accessToken, id, 'resolved');
    await changeStatus(caro.accessToken, id, 'closed');

    const { ticket, history } = await getTicket(nico.accessToken, id);
    expect(ticket.status).toBe('closed');
    expect(history.map(({ detail }) => detail)).toEqual([
      null,
      'open -> in_progress',
      'in_progress -> resolved',
      'resolved -> closed',
    ]);
    await expect(
      changeStatus(nico.accessToken, id, 'open'),
    ).rejects.toMatchObject({ status: 409 });
  });

  it('starts over when asked', async () => {
    const { accessToken } = await signIn(owner);
    await changeMemberStatus(accessToken, 'demo-caro', 'suspended');
    await expect(signIn(till)).rejects.toMatchObject({ status: 401 });
    resetDemo();
    await expect(signIn(till)).resolves.toBeTruthy();
  });

  it('starts a fresh morning after a day', async () => {
    const { accessToken } = await signIn(owner);
    await createTicket(accessToken, { title: 'Viejo', description: 'Viejo' });
    const before = await listTickets(accessToken);
    const now = Date.now();
    jest.spyOn(Date, 'now').mockReturnValue(now + 25 * 60 * 60 * 1000);
    const after = await listTickets(accessToken);
    jest.restoreAllMocks();
    expect(after.total).toBe(before.total - 1);
  });

  it('works when the browser blocks storage', async () => {
    const blocked = jest
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    const blockedWrite = jest
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(() => {
        throw new Error('blocked');
      });
    await signIn(owner);
    expect((await refreshRequest())?.user.email).toBe(owner);
    blocked.mockRestore();
    blockedWrite.mockRestore();
  });

  it.each(['es', 'en'] as const)(
    'has a known category and priority in every prepared answer (%s)',
    (language) => {
      for (const { ticket } of createSeed(language).tickets) {
        if (ticket.status === 'closed') continue;
        const answers = preparedAnswers(ticket.id, language);
        expect(Object.keys(answers ?? {})).toEqual([...SUGGESTION_TASKS]);
        const { category } = answers!.classification as { category: string };
        const { priority } = answers!.priority as { priority: string };
        expect(Object.keys(enUS.aiCategory)).toContain(category);
        expect(Object.keys(enUS.ticketPriority)).toContain(priority);
      }
    },
  );
});
