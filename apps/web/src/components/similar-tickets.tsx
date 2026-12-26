'use client';

import { useEffect, useMemo, useState } from 'react';
import { relativeTime } from '../lib/format';
import { findSimilar, listUnfinished, type Described } from '../lib/similar';
import type { Ticket } from '../lib/tickets';
import { useDictionary } from './dictionary-context';
import { LocaleLink } from './locale-link';
import styles from './similar-tickets.module.css';

/**
 * Says when an open ticket looks like this one. It only points: it never
 * blocks a new request or closes an old one, because shared words are a hint
 * and not proof.
 */
export function SimilarTickets({
  accessToken,
  described,
  title,
  hint,
}: {
  accessToken: string;
  described: Described;
  title: string;
  hint: string;
}) {
  const dict = useDictionary();
  const [unfinished, setUnfinished] = useState<Ticket[]>([]);

  useEffect(() => {
    let cancelled = false;
    listUnfinished(accessToken).then(
      (tickets) => {
        if (!cancelled) setUnfinished(tickets);
      },
      // Without the list there is no hint, and nothing else is affected.
      () => undefined,
    );
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const { id, title: words, branchId } = described;
  const similar = useMemo(
    () => findSimilar({ id, title: words, branchId }, unfinished),
    [id, words, branchId, unfinished],
  );

  return (
    // Always present, so a screen reader announces what appears inside.
    <div role="status">
      {similar.length > 0 ? (
        <div className={styles.similar}>
          <p className={styles.title}>{title}</p>
          <ul>
            {similar.map((ticket) => (
              <li key={ticket.id}>
                <LocaleLink href={`/tickets/${ticket.id}`}>
                  {ticket.title}
                </LocaleLink>
                <span>
                  {dict.ticketStatus[ticket.status]} ·{' '}
                  {relativeTime(ticket.createdAt, dict.common.languageTag)}
                </span>
              </li>
            ))}
          </ul>
          <p className={styles.hint}>{hint}</p>
        </div>
      ) : null}
    </div>
  );
}
