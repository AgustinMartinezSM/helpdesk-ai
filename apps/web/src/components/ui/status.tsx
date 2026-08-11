'use client';

import type { TicketPriority, TicketStatus } from '../../lib/tickets';
import { useDictionary } from '../dictionary-context';
import styles from './status.module.css';

/**
 * The stored status and priority, said in the reader's language.
 *
 * The label maps used to live here as module constants and were DUPLICATED by
 * the ticket list, which restated all four statuses for its filter row. They
 * are the dictionary's now — keyed by the stored value, so the wire keeps
 * saying `in_progress` while each language says what it says. Same rule the
 * role labels have followed since Sprint 9.14: the key is data, the label is
 * presentation.
 *
 * These became client components in Sprint 10.9 for that reason. They render
 * only inside the authenticated app and the auth flow, both of which are
 * already client trees under a dictionary provider.
 */

const STATUS_CLASS: Record<TicketStatus, string> = {
  open: styles.open,
  in_progress: styles.inProgress,
  resolved: styles.resolved,
  closed: styles.closed,
};

const PRIORITY_CLASS: Record<TicketPriority, string> = {
  low: styles.pLow,
  medium: styles.pMedium,
  high: styles.pHigh,
  urgent: styles.pUrgent,
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const dict = useDictionary();
  return (
    <span className={`${styles.badge} ${STATUS_CLASS[status]}`}>
      <span className={styles.dot} aria-hidden="true" />
      {dict.ticketStatus[status]}
    </span>
  );
}

export function PriorityDot({ priority }: { priority: TicketPriority }) {
  const dict = useDictionary();
  return (
    <span className={styles.priority}>
      <span
        className={`${styles.dot} ${PRIORITY_CLASS[priority]}`}
        aria-hidden="true"
      />
      {dict.ticketPriority[priority]}
    </span>
  );
}
