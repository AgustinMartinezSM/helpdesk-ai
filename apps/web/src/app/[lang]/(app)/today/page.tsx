'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AssignTicket } from '../../../../components/assign-ticket';
import { useAuth } from '../../../../components/auth-context';
import { useDictionary } from '../../../../components/dictionary-context';
import { LocaleLink } from '../../../../components/locale-link';
import { ButtonLink } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { EmptyState } from '../../../../components/ui/empty-state';
import { LockIcon, PlusIcon } from '../../../../components/ui/icons';
import { LoadError } from '../../../../components/ui/load-error';
import { PageBand } from '../../../../components/ui/page-band';
import { RequestRoute } from '../../../../components/ui/request-route';
import { Skeleton } from '../../../../components/ui/skeleton';
import { PriorityDot } from '../../../../components/ui/status';
import { describeError } from '../../../../lib/api-error';
import { listAssignees, type Assignee } from '../../../../lib/assignees';
import { format } from '../../../../lib/dictionaries';
import { formatToday, relativeTime } from '../../../../lib/format';
import { can, PERMISSIONS } from '../../../../lib/permissions';
import {
  listBranches,
  listTickets,
  type BranchOption,
  type Ticket,
} from '../../../../lib/tickets';
import { sortToday } from '../../../../lib/today';
import styles from './page.module.css';

/** The most the server gives in one answer. */
const PAGE = 100;

/** "Dos pedidos…": small numbers read better as words. */
function headline(
  words: {
    waitingNone: string;
    waitingOne: string;
    waitingMany: string;
    numbers: string;
  },
  waiting: number,
): string {
  if (waiting === 0) return words.waitingNone;
  if (waiting === 1) return words.waitingOne;
  const word = words.numbers.split(' ')[waiting] ?? String(waiting);
  return format(words.waitingMany, {
    count: word.charAt(0).toUpperCase() + word.slice(1),
  });
}

function Tally({
  title,
  rows,
  zero,
}: {
  title: string;
  rows: Array<{ key: string; name: string; count: number }>;
  zero: string;
}) {
  const most = Math.max(1, ...rows.map(({ count }) => count));
  return (
    <Card className={styles.tally}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <ul>
        {rows.map(({ key, name, count }) => (
          <li key={key}>
            <span className={styles.tallyName}>{name}</span>
            <span className={styles.bar} aria-hidden="true">
              <span style={{ transform: `scaleX(${count / most})` }} />
            </span>
            <strong>{count || zero}</strong>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function TodayPage() {
  const dict = useDictionary();
  const words = dict.today;
  const { status, session } = useAuth();
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [truncated, setTruncated] = useState(false);
  const [people, setPeople] = useState<Assignee[] | null>(null);
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const isStaff = can(session, PERMISSIONS.TICKETS_ASSIGN_SELF);

  const load = useCallback(async () => {
    if (!session || !isStaff) return;
    const { accessToken } = session;
    setError(null);
    // Names and branches only label the rows, so losing them is not an error.
    listAssignees(session).then(setPeople, () => setPeople([]));
    listBranches(accessToken).then(setBranches, () => undefined);
    try {
      const pages = await Promise.all(
        (['open', 'in_progress', 'resolved'] as const).map((wanted) =>
          listTickets(accessToken, { status: wanted, take: PAGE }),
        ),
      );
      setTickets(pages.flatMap(({ items }) => items));
      setTruncated(pages.some(({ items, total }) => total > items.length));
    } catch (failure) {
      setError(describeError(dict, failure, dict.ticketDetail.loadFailed));
    }
  }, [session, isStaff, dict]);

  useEffect(() => {
    void load();
  }, [load]);

  const today = useMemo(() => (tickets ? sortToday(tickets) : null), [tickets]);

  if (status === 'anonymous') {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.tickets.signedOutTitle}
        hint={words.signedOutBody}
        action={<ButtonLink href="/login">{dict.tickets.signIn}</ButtonLink>}
      />
    );
  }

  if (status === 'authenticated' && !isStaff) {
    return (
      <EmptyState
        title={words.staffOnlyTitle}
        hint={words.staffOnlyBody}
        action={<ButtonLink href="/tickets">{words.goToTickets}</ButtonLink>}
      />
    );
  }

  if (!session || !today) {
    return (
      <div className={styles.page}>
        <PageBand>
          <h1 className={styles.title}>{words.title}</h1>
        </PageBand>
        {error ? (
          <LoadError message={error} onRetry={() => void load()} />
        ) : (
          <div
            role="status"
            aria-label={words.loading}
            className={styles.loading}
          >
            {[0, 1, 2].map((index) => (
              <Card key={index}>
                <Skeleton width="55%" height="1.25rem" />
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  const me = session.user.id;
  const nameOf = (userId: string) =>
    userId === me
      ? dict.ticketAssignee.you
      : people?.find((person) => person.userId === userId)?.name;
  const { waiting, quiet, underway, resolvedToday, byPerson, byBranch } = today;
  const moving = [...underway, ...resolvedToday];

  const branchRows = branches.map(({ id, name }) => ({
    key: id,
    name,
    count: byBranch.get(id) ?? 0,
  }));
  const elsewhere = [...byBranch].reduce(
    (sum, [id, n]) => (branches.some((b) => b.id === id) ? sum : sum + n),
    0,
  );
  if (elsewhere > 0) {
    branchRows.push({ key: '', name: words.noBranch, count: elsewhere });
  }

  const personRows = [...byPerson]
    .map(([userId, count]) => ({
      key: userId ?? '',
      name:
        userId === null
          ? words.nobody
          : (nameOf(userId) ?? dict.roleTemplate.unknown),
      count,
    }))
    // Nobody goes last, the way it reads out loud.
    .sort((a, b) => Number(!a.key) - Number(!b.key) || b.count - a.count);

  function row(ticket: Ticket) {
    const isQuiet = quiet.includes(ticket);
    const branch = branches.find(({ id }) => id === ticket.branchId)?.name;
    const when = relativeTime(
      isQuiet ? ticket.updatedAt : ticket.createdAt,
      dict.common.languageTag,
    );
    const holder = ticket.assigneeId
      ? (nameOf(ticket.assigneeId) ?? '')
      : dict.ticketDetail.unassigned;
    return (
      <li key={ticket.id}>
        <Card className={styles.row}>
          <div className={styles.rowMain}>
            <LocaleLink
              href={`/tickets/${ticket.id}`}
              className={styles.rowTitle}
            >
              {ticket.title}
            </LocaleLink>
            <p className={styles.rowMeta}>
              {branch ? <strong>{branch}</strong> : null}
              <PriorityDot priority={ticket.priority} />
              <span>{isQuiet ? format(words.noNews, { when }) : when}</span>
            </p>
          </div>
          <div className={styles.rowRoute}>
            <RequestRoute status={ticket.status} />
            <p className={styles.rowState}>
              <span>{dict.ticketStatus[ticket.status]}</span>
              <span>{holder}</span>
            </p>
          </div>
          {isQuiet ? (
            <ButtonLink
              href={`/tickets/${ticket.id}${ticket.assigneeId === me ? '' : '?ask=news'}#comment`}
              variant="secondary"
              size="sm"
            >
              {ticket.assigneeId === me ? words.giveNews : words.askForNews}
            </ButtonLink>
          ) : null}
          {session && !ticket.assigneeId ? (
            <AssignTicket
              session={session}
              ticket={ticket}
              people={people}
              load={byPerson}
              onAssigned={(updated, message) => {
                setTickets((all) =>
                  (all ?? []).map((t) => (t.id === updated.id ? updated : t)),
                );
                setNote(message);
              }}
            />
          ) : null}
        </Card>
      </li>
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
        <p className={styles.date}>{formatToday(dict.common.languageTag)}</p>
        <h1 className={styles.title}>{headline(words, waiting.length)}</h1>
        <p className={styles.summary}>
          {format(words.summary, {
            taken: quiet.length + underway.length,
            resolved: resolvedToday.length,
          })}
        </p>
      </PageBand>

      {error ? <LoadError message={error} onRetry={() => void load()} /> : null}
      <p role="status" className={note ? styles.note : 'sr-only'}>
        {note}
      </p>

      <div className={styles.columns}>
        <div className={styles.lists}>
          <section aria-labelledby="decide">
            <h2 id="decide" className={styles.sectionTitle}>
              {words.decide}
            </h2>
            {waiting.length + quiet.length > 0 ? (
              <ul className={styles.list}>{[...waiting, ...quiet].map(row)}</ul>
            ) : (
              <p className={styles.nothing}>{words.decideEmpty}</p>
            )}
          </section>
          <section aria-labelledby="underway">
            <h2 id="underway" className={styles.sectionTitle}>
              {words.underway}
            </h2>
            {moving.length > 0 ? (
              <ul className={styles.list}>{moving.map(row)}</ul>
            ) : (
              <p className={styles.nothing}>{words.underwayEmpty}</p>
            )}
          </section>
          {truncated ? (
            <p className={styles.more}>
              {format(words.truncated, { shown: PAGE })}{' '}
              <LocaleLink href="/tickets">{words.seeAll}</LocaleLink>
            </p>
          ) : null}
        </div>

        <aside className={styles.side}>
          {branchRows.length > 0 ? (
            <Tally
              title={words.byBranch}
              rows={branchRows}
              zero={words.upToDate}
            />
          ) : null}
          {personRows.length > 0 ? (
            <Tally
              title={words.byPerson}
              rows={personRows}
              zero={words.upToDate}
            />
          ) : null}
        </aside>
      </div>
    </div>
  );
}
