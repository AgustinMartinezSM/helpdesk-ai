/**
 * The product's English strings, and the SHAPE every other language must have.
 *
 * This file is the source of the dictionary TYPE, not just one translation of
 * it: `ProductDictionary` is `typeof enUS`, so a key missing from es-AR is a
 * compile error and a key es-AR invents that this file does not have is an
 * excess-property error. Completeness is checked by the compiler in both
 * directions rather than by a test that somebody has to remember to extend.
 *
 * It carries today's copy verbatim. Sprint 10.9 did not rewrite the English —
 * moving a string into a dictionary and rewording it in the same change makes
 * the diff unreviewable, and the English was settled by Sprints 10.0 and 10.3.
 *
 * SCOPE: the authenticated product, the auth flow and shared components. The
 * marketing corpus is 4,569 words of brand voice and is Sprint 10.10; its
 * pages keep their inline English until then, and its dictionary is
 * server-only when it arrives, because those pages are server components and
 * their strings must never reach the browser.
 */
export const enUS = {
  shell: {
    mainNav: 'Main',
    tickets: 'Tickets',
    people: 'People',
    organization: 'Organization',
    accountMenu: 'Account menu',
    account: 'Account',
  },
  account: {
    title: 'Account',
    signOut: 'Sign out',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to see your account details.',
    signIn: 'Sign in',
    loading: 'Loading account',
  },
  login: {
    title: 'Sign in',
    subtitle: 'Welcome back — use your work account.',
    formLabel: 'login form',
    email: 'Email',
    password: 'Password',
    sharedWorkstation:
      'Shared computer — sign me out sooner and when the browser closes',
    submit: 'Sign in',
    failed: 'Login failed',
  },
  register: {
    title: 'Create your account',
    subtitle: 'You choose your own password. Nobody else ever sees it.',
    subtitleJoining:
      'Create an account first — then you can use your invitation code.',
    formLabel: 'register form',
    email: 'Email',
    password: 'Password',
    /** `{min}` is the configured minimum length — see `format`. */
    passwordHint:
      'At least {min} characters. Length is what matters — there are no character rules.',
    submit: 'Create account',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in',
    failed: 'Could not create the account',
  },
  common: {
    /** Shown when a request fails and the server said nothing usable. */
    somethingWentWrong: 'Something went wrong',
  },
} as const;

/**
 * The shape of a product dictionary. Deliberately derived rather than declared
 * by hand: a hand-written interface is a third place to forget a key.
 */
export type ProductDictionary = {
  readonly [Section in keyof typeof enUS]: {
    readonly [Key in keyof (typeof enUS)[Section]]: string;
  };
};
