import styles from './mark.module.css';

/**
 * The HelpDesk AI mark: a dot, a line and an end stop. A request arrives with
 * nowhere to be, gets on a track, and reaches an end somebody decided.
 *
 * It needs no dark variant, because the field and the ink on it are the same
 * in both themes. `tone="mono"` drops the field and draws in `currentColor`,
 * for places that can't carry one.
 */
export function Mark({
  size = 28,
  tone = 'brand',
  className,
}: {
  size?: number;
  tone?: 'brand' | 'mono';
  className?: string;
}) {
  const mono = tone === 'mono';
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      role="presentation"
      aria-hidden="true"
      focusable="false"
      className={[styles.mark, className].filter(Boolean).join(' ')}
    >
      {!mono && <rect width="32" height="32" rx="8" className={styles.field} />}
      <g className={mono ? styles.inkMono : styles.ink}>
        <circle cx="8" cy="16" r="3.25" />
        <rect x="13.5" y="14.25" width="8.5" height="3.5" rx="1.75" />
        {/* The end somebody decided. Taller, so it reads as a stop rather
            than as more track — and it survives down to 16px. */}
        <rect x="24" y="10" width="3.5" height="12" rx="1.75" />
      </g>
    </svg>
  );
}
