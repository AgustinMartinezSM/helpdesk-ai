import type { Ticket, TicketPriority } from './tickets';

/** How long a request can go without news before it needs a nudge. */
const QUIET_MS = 24 * 60 * 60 * 1000;

const URGENCY: Record<TicketPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export interface Today {
  /** Nobody has these yet. */
  waiting: Ticket[];
  /** Somebody has these, and nothing has happened for a day. */
  quiet: Ticket[];
  underway: Ticket[];
  resolvedToday: Ticket[];
  /** Unfinished requests per person; the null key is nobody. */
  byPerson: Map<string | null, number>;
  /** Unfinished requests per branch; the null key is no branch. */
  byBranch: Map<string | null, number>;
}

function count<K>(tally: Map<K, number>, key: K) {
  tally.set(key, (tally.get(key) ?? 0) + 1);
}

/** Most urgent first, and among equals the one that has waited longest. */
function byUrgency(a: Ticket, b: Ticket): number {
  return (
    URGENCY[a.priority] - URGENCY[b.priority] ||
    a.createdAt.localeCompare(b.createdAt)
  );
}

/** Splits the tickets a person can see into what needs a decision and what does not. */
export function sortToday(tickets: Ticket[], now = new Date()): Today {
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const today: Today = {
    waiting: [],
    quiet: [],
    underway: [],
    resolvedToday: [],
    byPerson: new Map(),
    byBranch: new Map(),
  };

  for (const ticket of [...tickets].sort(byUrgency)) {
    const updated = Date.parse(ticket.updatedAt);
    if (ticket.status === 'resolved' || ticket.status === 'closed') {
      if (ticket.status === 'resolved' && updated >= midnight) {
        today.resolvedToday.push(ticket);
      }
      continue;
    }
    count(today.byPerson, ticket.assigneeId);
    count(today.byBranch, ticket.branchId);
    if (!ticket.assigneeId) today.waiting.push(ticket);
    else if (now.getTime() - updated > QUIET_MS) today.quiet.push(ticket);
    else today.underway.push(ticket);
  }
  return today;
}
