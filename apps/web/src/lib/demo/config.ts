/**
 * The demo build: the same screens, answered from the browser instead of the
 * platform. `NEXT_PUBLIC_DEMO=1` turns it on at build time, so a normal build
 * never offers it and its pages never download its data.
 */
export const DEMO = process.env.NEXT_PUBLIC_DEMO === '1';

/** The three people a visitor can be, and the first screen each one opens. */
export const DEMO_ROLES = [
  { key: 'owner', email: 'marta@casanorte.example', start: '/tickets' },
  { key: 'support', email: 'nico@casanorte.example', start: '/tickets' },
  { key: 'till', email: 'caro@casanorte.example', start: '/tickets/new' },
] as const;

export type DemoRole = (typeof DEMO_ROLES)[number]['key'];

/** The accounts are invented, so their password is not a secret. */
export const DEMO_PASSWORD = 'demo';
