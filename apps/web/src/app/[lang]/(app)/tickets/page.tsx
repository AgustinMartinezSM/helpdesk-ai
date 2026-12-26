'use client';

import { describeError } from '../../../../lib/api-error';
import { LocaleLink } from '../../../../components/locale-link';
import { useDictionary } from '../../../../components/dictionary-context';
import { format } from '../../../../lib/dictionaries';
import { useEffect, useState } from 'react';
import { useAuth } from '../../../../components/auth-context';
import { ButtonLink } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { EmptyState } from '../../../../components/ui/empty-state';
import { LoadError } from '../../../../components/ui/load-error';
import {
  ChevronRightIcon,
  LockIcon,
  PlusIcon,
  TicketIcon,
} from '../../../../components/ui/icons';
import { Skeleton } from '../../../../components/ui/skeleton';
import { PriorityDot } from '../../../../components/ui/status';
import { relativeTime } from '../../../../lib/format';
import { can, PERMISSIONS } from '../../../../lib/permissions';
import { listMyTeams, type SupportTeam } from '../../../../lib/teams';
import {
  listBranches,
  listTickets,
  type Ticket,
  type TicketStatus,
} from '../../../../lib/tickets';
import { PageBand } from '../../../../components/ui/page-band';
import { RequestRoute } from '../../../../components/ui/request-route';
import styles from './page.module.css';

type Filter = TicketStatus | 'all';

/**
 * The values only. Their labels come from the dictionary at render time —
 * this array used to restate all four statuses, a second copy of the map in
 * components/ui/status that could drift from it silently.
 */
const FILTERS: Filter[] = ['all', 'open', 'in_progress', 'resolved', 'closed'];

function RowSkeletons() {
  const dict = useDictionary();
  return (
    <div
      role="status"
      aria-label={dict.tickets.loading}
      className={styles.list}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <Card key={index} className={styles.row}>
          <div className={styles.rowMain}>
            <Skeleton width="55%" height="1rem" />
            <Skeleton width="7rem" height="0.75rem" />
          </div>
          <Skeleton width="9rem" height="1.375rem" />
        </Card>
      ))}
    </div>
  );
}

export default function TicketsPage() {
  const { status, session } = useAuth();
  const dict = useDictionary();
  const [filter, setFilter] = useState<Filter>('all');
  const [team, setTeam] = useState<string>('all');
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [teams, setTeams] = useState<SupportTeam[]>([]);

  const [branchNames, setBranchNames] = useState<Map<string, string>>(
    new Map(),
  );

  const canReadTeams = can(session, PERMISSIONS.TICKETS_READ_TEAM);
  const accessToken = session?.accessToken;

  useEffect(() => {
    if (status !== 'authenticated' || !accessToken || !canReadTeams) {
      return;
    }
    let cancelled = false;
    // The caller's OWN teams, which is what the server would intersect the
    // filter with anyway. Nobody's ticket list should offer a team whose
    // work they cannot see.
    listMyTeams(accessToken)
      .then((mine) => {
        if (!cancelled) {
          setTeams(mine);
        }
      })
      .catch(() => {
        // The team filter simply does not appear; the listing is unaffected.
        if (!cancelled) {
          setTeams([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [status, accessToken, canReadTeams]);

  useEffect(() => {
    if (status !== 'authenticated' || !accessToken) {
      return;
    }
    let cancelled = false;
    listBranches(accessToken)
      .then((branches) => {
        if (!cancelled) {
          setBranchNames(new Map(branches.map(({ id, name }) => [id, name])));
        }
      })
      .catch(() => {
        // Rows go without the place; the listing itself is unaffected.
      });
    return () => {
      cancelled = true;
    };
  }, [status, accessToken]);

  useEffect(() => {
    if (status !== 'authenticated' || !session) {
      return;
    }
    let cancelled = false;
    setTickets(null);
    setTotal(null); // a stale count would describe the previous filter
    setError(null);
    listTickets(session.accessToken, {
      ...(filter === 'all' ? {} : { status: filter }),
      ...(team === 'all' ? {} : { assignedTeamId: team }),
    })
      .then((page) => {
        if (!cancelled) {
          setTickets(page.items);
          setTotal(page.total);
        }
      })
      .catch((loadError: Error) => {
        if (!cancelled) {
          setError(
            describeError(dict, loadError, dict.ticketDetail.loadFailed),
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [status, session, filter, team, attempt, dict]);

  if (status === 'loading') {
    return (
      <div className={styles.page}>
        <PageBand>
          <h1 className={styles.title}>{dict.tickets.title}</h1>
          <p className={styles.count}>{'\u00a0'}</p>
        </PageBand>
        <RowSkeletons />
      </div>
    );
  }

  if (status === 'anonymous') {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.tickets.signedOutTitle}
        hint={dict.tickets.signedOutBody}
        action={<ButtonLink href="/login">{dict.tickets.signIn}</ButtonLink>}
      />
    );
  }

  return (
    <div className={styles.page}>
      <PageBand
        action={
          <ButtonLink href="/tickets/new">
            <PlusIcon size={16} />
            {dict.tickets.newTicket}
          </ButtonLink>
        }
      >
        <h1 className={styles.title}>{dict.tickets.title}</h1>
        <p className={styles.count}>
          {total !== null ? format(dict.tickets.total, { total }) : '\u00a0'}
        </p>
      </PageBand>

      <div
        className={styles.filters}
        role="group"
        aria-label={dict.tickets.filterByStatus}
      >
        {FILTERS.map((option) => (
          <button
            key={option}
            type="button"
            className={
              filter === option
                ? `${styles.filter} ${styles.filterActive}`
                : styles.filter
            }
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          >
            {option === 'all'
              ? dict.tickets.allStatuses
              : dict.ticketStatus[option]}
          </button>
        ))}
      </div>

      {/* Only when the person is in more than nothing: an organization that
          has configured no teams, or somebody who belongs to none, is not
          asked about a concept that does not apply to them (ADR 0016).

          Labelled "Show", not "Filter", and that word is load-bearing
          (Sprint 9.14). Choosing a team narrows to that team's work AND
          keeps the caller's own requests, because the server's team scope is
          a visibility rule rather than a filter — `assignedTeamId IN (…) OR
          requesterId = me`, deliberate since Sprint 9.5 so a manager never
          loses sight of a request they filed themselves. Sprint 9.13 called
          this control a filter, which promised a narrowing it does not
          perform. */}
      {teams.length > 0 ? (
        <div
          className={styles.filters}
          role="group"
          aria-label={dict.tickets.showTickets}
        >
          <button
            type="button"
            className={
              team === 'all'
                ? `${styles.filter} ${styles.filterActive}`
                : styles.filter
            }
            aria-pressed={team === 'all'}
            onClick={() => setTeam('all')}
          >
            {dict.tickets.allTeams}
          </button>
          {teams.map((option) => (
            <button
              key={option.teamId}
              type="button"
              className={
                team === option.teamId
                  ? `${styles.filter} ${styles.filterActive}`
                  : styles.filter
              }
              aria-pressed={team === option.teamId}
              onClick={() => setTeam(option.teamId)}
            >
              {option.name}
            </button>
          ))}
        </div>
      ) : null}

      {/* Said rather than left to be discovered: a request you filed yourself
          stays visible whichever team is selected. */}
      {teams.length > 0 && team !== 'all' ? (
        <p className={styles.scopeNote}>{dict.tickets.teamScopeNote}</p>
      ) : null}

      {error ? (
        <LoadError message={error} onRetry={() => setAttempt((n) => n + 1)} />
      ) : null}

      {tickets === null && !error ? <RowSkeletons /> : null}

      {tickets?.length === 0 ? (
        filter === 'all' ? (
          <EmptyState
            icon={<TicketIcon size={22} />}
            title={dict.tickets.emptyTitle}
            hint={dict.tickets.emptyBody}
            action={
              <ButtonLink href="/tickets/new">
                <PlusIcon size={16} />
                {dict.tickets.emptyAction}
              </ButtonLink>
            }
          />
        ) : (
          <EmptyState
            icon={<TicketIcon size={22} />}
            title={dict.tickets.noMatchTitle}
            hint={dict.tickets.noMatchBody}
          />
        )
      ) : null}

      {tickets && tickets.length > 0 ? (
        <ul className={styles.list}>
          {tickets.map((ticket) => {
            const created = relativeTime(
              ticket.createdAt,
              dict.common.languageTag,
            );
            const branch = ticket.branchId
              ? branchNames.get(ticket.branchId)
              : undefined;
            return (
              <li key={ticket.id}>
                <LocaleLink
                  href={`/tickets/${ticket.id}`}
                  className={styles.rowLink}
                >
                  <Card interactive className={styles.row}>
                    <div className={styles.rowMain}>
                      <span className={styles.rowTitle}>{ticket.title}</span>
                      {branch || created ? (
                        <span className={styles.rowMeta}>
                          {branch}
                          {branch && created ? ' · ' : null}
                          {created
                            ? format(dict.ticketDetail.created, {
                                when: created,
                              })
                            : null}
                        </span>
                      ) : null}
                    </div>
                    <div className={styles.rowRoute}>
                      <RequestRoute status={ticket.status} />
                      <div className={styles.rowState}>
                        <span>{dict.ticketStatus[ticket.status]}</span>
                        <PriorityDot priority={ticket.priority} />
                      </div>
                    </div>
                    <ChevronRightIcon size={16} className={styles.chevron} />
                  </Card>
                </LocaleLink>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
