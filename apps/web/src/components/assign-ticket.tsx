'use client';

import { useEffect, useRef, useState } from 'react';
import { describeError } from '../lib/api-error';
import type { Assignee } from '../lib/assignees';
import { format } from '../lib/dictionaries';
import { can, PERMISSIONS } from '../lib/permissions';
import type { BrowserSession } from '../lib/session';
import { assignTicket, type Ticket } from '../lib/tickets';
import { useDictionary } from './dictionary-context';
import styles from './assign-ticket.module.css';
import { Button } from './ui/button';
import { FormError } from './ui/field';

export interface AssignTicketProps {
  session: BrowserSession;
  ticket: Ticket;
  /** Null while loading; empty when the caller may not read the list. */
  people: Assignee[] | null;
  /** Unfinished tickets per person, to share the work evenly. */
  load?: Map<string | null, number>;
  onAssigned: (ticket: Ticket, message: string) => void;
}

/**
 * Gives a ticket to a person in two taps: open, then a name.
 *
 * Whoever may only take work for themselves gets a single button instead, and
 * whoever may do neither gets nothing.
 */
export function AssignTicket({
  session,
  ticket,
  people,
  load,
  onAssigned,
}: AssignTicketProps) {
  const dict = useDictionary();
  const words = dict.ticketAssignee;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstChoice = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLDivElement>(null);

  const me = session.user.id;
  const canTake = can(session, PERMISSIONS.TICKETS_ASSIGN_SELF);
  const canGive = can(session, PERMISSIONS.TICKETS_ASSIGN_AGENT);

  useEffect(() => {
    if (open) firstChoice.current?.focus();
  }, [open]);

  async function give(to: { userId: string; name: string } | null) {
    setBusy(true);
    setError(null);
    try {
      const updated = await assignTicket(
        session.accessToken,
        ticket.id,
        to?.userId ?? null,
      );
      setOpen(false);
      const message = !to
        ? words.released
        : to.userId === me
          ? words.doneYou
          : words.done;
      onAssigned(
        updated,
        format(message, { name: to?.name ?? '', title: ticket.title }),
      );
    } catch (failure) {
      setError(describeError(dict, failure, words.failed));
    } finally {
      setBusy(false);
    }
  }

  function close() {
    setOpen(false);
    setError(null);
    opener.current?.querySelector('button')?.focus();
  }

  const myself = { userId: me, name: words.you };
  if (!canTake || (!canGive && ticket.assigneeId === me)) {
    return null;
  }

  if (!canGive) {
    return (
      <div className={styles.assign}>
        <Button size="sm" loading={busy} onClick={() => void give(myself)}>
          {words.take}
        </Button>
        {error ? <FormError>{error}</FormError> : null}
      </div>
    );
  }

  const others = (people ?? []).filter(
    ({ userId, canTake: able }) => able && userId !== me,
  );
  const choices = [myself, ...others].filter(
    ({ userId }) => userId !== ticket.assigneeId,
  );

  return (
    <div
      className={styles.assign}
      ref={opener}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) close();
      }}
    >
      <Button
        size="sm"
        variant={ticket.assigneeId || open ? 'secondary' : 'primary'}
        aria-expanded={open}
        aria-label={`${open ? words.cancel : ticket.assigneeId ? words.change : words.assign}: ${ticket.title}`}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? words.cancel : ticket.assigneeId ? words.change : words.assign}
      </Button>

      {open ? (
        <div className={styles.choices} role="group" aria-label={words.choose}>
          <p className={styles.question}>{words.choose}</p>
          {choices.map((choice, index) => (
            <button
              key={choice.userId}
              ref={index === 0 ? firstChoice : undefined}
              type="button"
              className={styles.choice}
              disabled={busy}
              onClick={() => void give(choice)}
            >
              <strong>{choice.name}</strong>
              {load ? (
                <span>
                  {format(words.load, { count: load.get(choice.userId) ?? 0 })}
                </span>
              ) : null}
            </button>
          ))}
          {ticket.assigneeId ? (
            <button
              type="button"
              className={styles.choice}
              disabled={busy}
              onClick={() => void give(null)}
            >
              {words.release}
            </button>
          ) : null}
          {people === null ? (
            <p className={styles.note}>{words.loading}</p>
          ) : null}
          {people?.length === 0 ? (
            <p className={styles.note}>{words.onlyYou}</p>
          ) : null}
        </div>
      ) : null}
      {error ? <FormError>{error}</FormError> : null}
    </div>
  );
}
