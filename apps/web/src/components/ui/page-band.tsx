import type { ReactNode } from 'react';
import styles from './page-band.module.css';

/**
 * The yellow band that carries a page's title.
 *
 * It must be the first thing on the page: it pulls itself up against the
 * header so the two read as one block, and paints out to both edges of the
 * window while its content stays on the page's own column.
 */
export function PageBand({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <header className={styles.band} data-surface="brand">
      <div className={styles.copy}>{children}</div>
      {action}
    </header>
  );
}
