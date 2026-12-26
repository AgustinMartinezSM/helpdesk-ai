import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import TodayPage from '../src/app/[lang]/(app)/today/page';
import { AuthProvider } from '../src/components/auth-context';
import type { Ticket } from '../src/lib/tickets';
import { sortToday } from '../src/lib/today';

jest.mock('next/navigation', () => ({
  usePathname: () => '/en/today',
  useRouter: () => ({ push: jest.fn() }),
}));

const HOUR = 60 * 60 * 1000;
const NOW = new Date(2026, 11, 26, 10, 20);

function ticket(id: string, over: Partial<Ticket> = {}, now = NOW): Ticket {
  const at = new Date(now.getTime() - HOUR).toISOString();
  return {
    id,
    title: id,
    description: '',
    status: 'open',
    priority: 'medium',
    category: null,
    requesterId: 'caro',
    assigneeId: null,
    branchId: null,
    operationalStationId: null,
    assignedTeamId: null,
    createdAt: at,
    updatedAt: at,
    ...over,
  };
}

const ids = (tickets: Ticket[]) => tickets.map(({ id }) => id);

describe('sortToday', () => {
  const ago = (hours: number) =>
    new Date(NOW.getTime() - hours * HOUR).toISOString();

  it('puts the most urgent first, and then the one that waited longest', () => {
    const { waiting } = sortToday(
      [
        ticket('low', { priority: 'low', createdAt: ago(90) }),
        ticket('recent', { priority: 'urgent', createdAt: ago(1) }),
        ticket('old', { priority: 'urgent', createdAt: ago(5) }),
      ],
      NOW,
    );
    expect(ids(waiting)).toEqual(['old', 'recent', 'low']);
  });

  it('separates what moves from what has been quiet for a day', () => {
    const nico = { assigneeId: 'nico', status: 'in_progress' as const };
    const today = sortToday(
      [
        ticket('moving', { ...nico, updatedAt: ago(23) }),
        ticket('quiet', { ...nico, updatedAt: ago(25) }),
      ],
      NOW,
    );
    expect(ids(today.underway)).toEqual(['moving']);
    expect(ids(today.quiet)).toEqual(['quiet']);
  });

  it('counts only unfinished work, and shows what was resolved since midnight', () => {
    const today = sortToday(
      [
        ticket('today', { status: 'resolved', updatedAt: ago(2) }),
        ticket('yesterday', { status: 'resolved', updatedAt: ago(12) }),
        ticket('closed', { status: 'closed', updatedAt: ago(1) }),
        ticket('waiting', { branchId: 'centro' }),
      ],
      NOW,
    );
    expect(ids(today.resolvedToday)).toEqual(['today']);
    expect([...today.byPerson]).toEqual([[null, 1]]);
    expect([...today.byBranch]).toEqual([['centro', 1]]);
  });
});

const PEOPLE = [
  { userId: 'nico', displayName: 'Nico', roleTemplate: 'agent' },
  { userId: 'caro', displayName: 'Caro', roleTemplate: 'requester' },
  {
    userId: 'ana',
    displayName: 'Ana',
    roleTemplate: 'agent',
    status: 'suspended',
  },
].map((person) => ({
  email: `${person.userId}@b.com`,
  preferredName: null,
  status: 'active',
  ...person,
}));

function serve(permissions: string[], tickets: Ticket[], ticketsStatus = 200) {
  const sent: Array<{ url: string; body: unknown }> = [];
  const answer = (status: number, body: unknown) =>
    ({ ok: status < 400, status, json: async () => body }) as Response;
  global.fetch = jest.fn(async (input: unknown, init?: RequestInit) => {
    const url = new URL(String(input));
    if (url.pathname === '/session/refresh') {
      return answer(200, {
        accessToken: 'jwt',
        expiresInSeconds: 900,
        permissions,
        organizationId: 'org-1',
        user: { id: 'me', email: 'me@b.com', roles: ['user'] },
      });
    }
    if (init?.method === 'PATCH') {
      const body = JSON.parse(String(init.body)) as Partial<Ticket>;
      sent.push({ url: url.pathname, body });
      const id = url.pathname.split('/')[2];
      return answer(200, { ...tickets.find((t) => t.id === id), ...body });
    }
    if (url.pathname === '/people') return answer(200, PEOPLE);
    if (url.pathname === '/tickets/branches') return answer(200, []);
    const items = tickets.filter(
      ({ status }) => status === url.searchParams.get('status'),
    );
    return answer(ticketsStatus, { items, total: items.length });
  }) as unknown as typeof fetch;
  return sent;
}

const show = () =>
  render(
    <AuthProvider>
      <TodayPage />
    </AuthProvider>,
  );

const STAFF = ['tickets.assign_self', 'tickets.assign_agent', 'people.read'];

describe('the Today screen', () => {
  it('gives a waiting ticket to somebody who can take it', async () => {
    const sent = serve(STAFF, [ticket('printer', {}, new Date())]);
    show();

    await screen.findByText('One ticket is waiting for somebody to take it');
    fireEvent.click(screen.getByRole('button', { name: 'Assign: printer' }));
    const choices = await screen.findByRole('group', { name: 'Who takes it?' });
    await within(choices).findByRole('button', { name: /Nico/ });
    // Neither the till nor a suspended colleague is offered.
    expect(within(choices).queryByRole('button', { name: /Caro/ })).toBeNull();
    expect(within(choices).queryByRole('button', { name: /Ana/ })).toBeNull();

    fireEvent.click(within(choices).getByRole('button', { name: /Nico/ }));
    await screen.findByText('Every ticket has somebody on it');
    expect(screen.getByRole('status').textContent).toBe(
      'Nico has “printer” now.',
    );
    expect(sent).toEqual([
      { url: '/tickets/printer/assignee', body: { assigneeId: 'nico' } },
    ]);
  });

  it('lets whoever cannot assign others take it in one tap', async () => {
    const sent = serve(
      ['tickets.assign_self'],
      [ticket('printer', {}, new Date())],
    );
    show();
    fireEvent.click(
      await screen.findByRole('button', { name: 'I’ll take it' }),
    );
    await screen.findByText('Every ticket has somebody on it');
    expect(sent[0].body).toEqual({ assigneeId: 'me' });
  });

  it('sends whoever only files tickets to their own list', async () => {
    serve([], []);
    show();
    const link = await screen.findByRole('link', { name: 'See my tickets' });
    expect(link.getAttribute('href')).toBe('/en/tickets');
  });

  it('offers to try again when the tickets do not arrive', async () => {
    serve(STAFF, [], 503);
    show();
    expect(
      await screen.findByRole('button', { name: /try again|retry/i }),
    ).toBeTruthy();
  });
});
