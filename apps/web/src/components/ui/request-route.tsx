'use client';

import { formatDateTime } from '../../lib/format';
import type { TicketHistoryEntry, TicketStatus } from '../../lib/tickets';
import { useDictionary } from '../dictionary-context';
import styles from './request-route.module.css';

/** How far along the line each status sits: the start, half way, the stop. */
const STEP: Record<TicketStatus, 0 | 1 | 2> = {
  open: 0,
  in_progress: 1,
  resolved: 2,
  closed: 2,
};

/**
 * The logo's dot, line and stop, put to work: the dot travels along the line
 * as a request goes from open to resolved.
 *
 * Decorative on its own. Whoever places it writes the status next to it.
 */
export function RequestRoute({
  status,
  size = 'sm',
}: {
  status: TicketStatus;
  size?: 'sm' | 'lg';
}) {
  return (
    <span
      className={`${styles.route} ${size === 'lg' ? styles.large : ''}`}
      data-step={STEP[status]}
      aria-hidden="true"
    >
      <span className={styles.line} />
      <span className={styles.done} />
      <span className={styles.stop} />
      <span className={styles.dot} />
    </span>
  );
}

/**
 * When the request reached a status, read from its history. The last time
 * wins, because a request can be reopened.
 */
function reachedAt(
  history: TicketHistoryEntry[],
  status: TicketStatus,
): string | undefined {
  const matches = history.filter((entry) =>
    status === 'open'
      ? entry.action === 'created'
      : entry.action === 'status_changed' && entry.detail?.endsWith(status),
  );
  return matches.at(-1)?.createdAt;
}

/** The large route with its three stages, for the page of one request. */
export function RequestProgress({
  status,
  history,
}: {
  status: TicketStatus;
  history: TicketHistoryEntry[];
}) {
  const dict = useDictionary();
  const step = STEP[status];
  const stages: TicketStatus[] = [
    'open',
    'in_progress',
    status === 'closed' ? 'closed' : 'resolved',
  ];

  return (
    <div className={styles.progress}>
      <RequestRoute status={status} size="lg" />
      <ol className={styles.stages} aria-label={dict.ticketDetail.progress}>
        {stages.map((stage, index) => {
          const when =
            index <= step
              ? formatDateTime(
                  reachedAt(history, stage),
                  dict.common.languageTag,
                )
              : dict.ticketDetail.stagePending;
          return (
            <li key={stage} aria-current={index === step ? 'step' : undefined}>
              <strong>{dict.ticketStatus[stage]}</strong>
              {when ? <span>{when}</span> : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
