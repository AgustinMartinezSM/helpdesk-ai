/**
 * Date helpers for the UI. Every formatter guards against missing or
 * invalid input by returning an empty string — callers hide the element.
 */

const DIVISIONS: Array<{ amount: number; unit: Intl.RelativeTimeFormatUnit }> =
  [
    { amount: 60, unit: 'seconds' },
    { amount: 60, unit: 'minutes' },
    { amount: 24, unit: 'hours' },
    { amount: 7, unit: 'days' },
    { amount: 4.34524, unit: 'weeks' },
    { amount: 12, unit: 'months' },
    { amount: Number.POSITIVE_INFINITY, unit: 'years' },
  ];

/**
 * "3 minutes ago", "hace 3 minutos"… relative to now. `languageTag` comes
 * from the dictionary (`common.languageTag`), so a date is always written in
 * the language of the sentence around it.
 */
export function relativeTime(
  iso: string | undefined,
  languageTag: string,
): string {
  if (!iso) {
    return '';
  }
  const then = Date.parse(iso);
  if (Number.isNaN(then)) {
    return '';
  }
  // Timestamps come from the server; clamp so clock skew can never
  // produce future phrasing ("in 5 seconds") for a creation date.
  const formatter = new Intl.RelativeTimeFormat(languageTag, {
    numeric: 'auto',
  });
  let duration = Math.min(0, (then - Date.now()) / 1000);
  for (const division of DIVISIONS) {
    if (Math.abs(duration) < division.amount) {
      return formatter.format(Math.round(duration), division.unit);
    }
    duration /= division.amount;
  }
  return '';
}

/** "Jul 28, 2026, 10:42 AM", "28 jul 2026, 10:42" — for history timestamps. */
export function formatDateTime(
  iso: string | undefined,
  languageTag: string,
): string {
  return write(iso, languageTag, { dateStyle: 'medium', timeStyle: 'short' });
}

/** The day alone, for deadlines. */
export function formatDate(
  iso: string | undefined,
  languageTag: string,
): string {
  return write(iso, languageTag, { dateStyle: 'medium' });
}

function write(
  iso: string | undefined,
  languageTag: string,
  style: Intl.DateTimeFormatOptions,
): string {
  if (!iso) {
    return '';
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat(languageTag, {
    ...style,
    // Argentina reads 13:36, and Intl would write "1:36 p. m.".
    ...((style.timeStyle || style.hour) && languageTag.startsWith('es')
      ? { hourCycle: 'h23' as const }
      : {}),
  }).format(date);
}

/** "12 minutos", "3 hours": a wait, rounded up so it is never too short. */
export function formatWait(seconds: number, languageTag: string): string {
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  const [value, unit] =
    minutes < 60 ? [minutes, 'minute'] : [Math.ceil(minutes / 60), 'hour'];
  return new Intl.NumberFormat(languageTag, {
    style: 'unit',
    unit,
    unitDisplay: 'long',
  }).format(value);
}

/** "sábado, 26 de diciembre, 10:20": the date over the day's work. */
export function formatToday(languageTag: string, now = new Date()): string {
  return write(now.toISOString(), languageTag, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  });
}
