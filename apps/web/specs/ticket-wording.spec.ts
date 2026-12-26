import { historyDetail } from '../src/lib/dictionaries';
import { enUS } from '../src/lib/dictionaries/en-US';
import { esAR } from '../src/lib/dictionaries/es-AR';
import { formatDate, relativeTime } from '../src/lib/format';

const TEAM = '0b0f7a52-6c1e-4b8e-9d0e-3a5f5b0a1c11';

describe('historyDetail', () => {
  it('names both statuses in the reader’s language', () => {
    const entry = { action: 'status_changed', detail: 'open -> in_progress' };
    expect(historyDetail(esAR, entry)).toBe(
      `${esAR.ticketStatus.open} → ${esAR.ticketStatus.in_progress}`,
    );
    expect(historyDetail(enUS, entry)).toBe(
      `${enUS.ticketStatus.open} → ${enUS.ticketStatus.in_progress}`,
    );
  });

  it.each([TEAM, `routed to support team ${TEAM}`, 'unassigned'])(
    'never shows an id for an assignment (%s)',
    (detail) => {
      const text = historyDetail(esAR, { action: 'assigned', detail });
      expect(text).toBeTruthy();
      expect(text).not.toContain(TEAM);
    },
  );

  it('marks an internal note and says nothing extra about a public one', () => {
    const action = 'comment_added';
    expect(historyDetail(esAR, { action, detail: 'internal' })).toBe(
      'nota interna',
    );
    expect(historyDetail(esAR, { action, detail: 'public' })).toBeNull();
  });
});

describe('dates', () => {
  it('are written in the language of the page', () => {
    const anHourAgo = new Date(Date.now() - 3_600_000).toISOString();
    expect(relativeTime(anHourAgo, 'es-AR')).toBe('hace 1 hora');
    expect(relativeTime(anHourAgo, 'en-US')).toBe('1 hour ago');
    expect(formatDate('2026-07-28T15:00:00Z', 'es-AR')).toContain('jul');
  });

  it('are left out when the value is missing or broken', () => {
    expect(relativeTime(undefined, 'es-AR')).toBe('');
    expect(formatDate('not a date', 'es-AR')).toBe('');
  });
});
