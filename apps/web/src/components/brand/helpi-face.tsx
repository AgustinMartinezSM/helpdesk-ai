/**
 * Helpi's face: the logo's dot and stop as two eyes, with a smile under them.
 * A drawing only, so whoever places it writes the name next to it.
 */
export function HelpiFace({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      style={{ flexShrink: 0 }}
    >
      <rect width="32" height="32" rx="9" fill="var(--mark-field)" />
      <circle cx="10.5" cy="13" r="3" fill="var(--brand-on)" />
      <rect
        x="20"
        y="8.5"
        width="3.4"
        height="9"
        rx="1.7"
        fill="var(--brand-on)"
      />
      <path
        d="M10 20.5 Q15.5 26 22 21.5"
        fill="none"
        stroke="var(--brand-on)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
