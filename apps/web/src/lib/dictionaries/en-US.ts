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
  /**
   * Keyed by the STORED status, so the wire keeps saying `in_progress` while
   * the interface says whatever each language says. Same rule as
   * `roleLabel`: the key is data, the label is presentation.
   */
  ticketStatus: {
    open: 'Open',
    in_progress: 'In progress',
    resolved: 'Resolved',
    closed: 'Closed',
  },
  ticketPriority: {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
  },
  tickets: {
    title: 'Tickets',
    loading: 'Loading tickets',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to see and manage your support tickets.',
    signIn: 'Sign in',
    /** `{total}` is the number of tickets the server reported. */
    total: '{total} total',
    newTicket: 'New ticket',
    filterByStatus: 'Filter by status',
    allStatuses: 'All',
    showTickets: 'Show tickets',
    allTeams: 'All teams',
    teamScopeNote:
      'Showing this team’s tickets, plus any request you opened yourself.',
    emptyTitle: 'No tickets yet',
    emptyBody:
      'When something needs attention, open a ticket and the team will pick it up.',
    emptyAction: 'Create your first ticket',
    noMatchTitle: 'No matching tickets',
    noMatchBody: 'Try another status filter.',
    statusChanged: 'Status changed to {status}',
  },
  /**
   * Role TEMPLATES, keyed by what `memberships.role_template` stores. The
   * separation is Sprint 9.14's and predates i18n: "the key is data, the label
   * is presentation". This is where that finally pays.
   */
  roleTemplate: {
    owner: 'Owner',
    organization_admin: 'Administrator',
    branch_manager: 'Branch manager',
    service_desk_manager: 'Service desk manager',
    team_manager: 'Team manager',
    agent: 'Technician',
    requester: 'Employee',
    auditor: 'Auditor',
    /** Shown when no template is known — never a blank. */
    unknown: 'Member',
  },
  /** The legacy GLOBAL role on the account, a different vocabulary (10.8). */
  globalRole: {
    user: 'Employee',
    agent: 'Technician',
    admin: 'Administrator',
  },
  newTicket: {
    title: 'New ticket',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to open a new support ticket.',
    signIn: 'Sign in',
    formLabel: 'new ticket form',
    subject: 'Title',
    subjectPlaceholder: 'Summarize the problem',
    description: 'Description',
    descriptionPlaceholder: 'What happened? What did you expect instead?',
    location: 'Location',
    noLocation: 'No specific location',
    workstation: 'Workstation',
    noWorkstation: 'No specific workstation',
    rememberedNote: 'This computer remembered its location.',
    forget: 'Forget it',
    priority: 'Priority',
    submit: 'Create ticket',
    failed: 'Creation failed',
  },
  join: {
    title: 'Join an organization',
    subtitle:
      'Paste the code an administrator gave you. Nobody emails these — if you do not have one, ask the person who invited you.',
    codeRequired: 'Paste the invitation code you were given.',
    loading: 'Loading',
    signedOutTitle: 'Sign in to use your invitation',
    signedOutBody:
      'An invitation is redeemed by the person it was addressed to, so you need an account first.',
    createAccount: 'Create an account',
    signIn: 'Sign in',
    /** `{organization}` is the organization that invited you. */
    joinedTitle: 'You are in — {organization}',
    /** `{role}` is the role template, already localized. */
    joinedAs: 'You joined as {role}.',
    alreadyBelonged:
      'You already belonged to {organization}, so nothing about your access changed.',
    goToRequests: 'Go to requests',
    previewLabel: 'Invitation',
    /** `{organization}` and `{role}` are filled in by the caller. */
    invitedYou: '{organization} invited you to join as {role}.',
    confirm: 'Join {organization}',
    cancel: 'Cancel',
    formLabel: 'join form',
    code: 'Invitation code',
    continue: 'Continue',
    readFailed: 'Could not read that code',
    useFailed: 'Could not use that code',
  },
  organizationNew: {
    title: 'Create your organization',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in first, then you can create an organization.',
    signIn: 'Sign in',
    createdBody:
      'You are its owner. Register the branches you work from, then invite the people who work there.',
    createdAction: 'Set it up',
    name: 'Organization name',
    namePlaceholder: 'Ferretería Sur',
    invitedInstead: 'Somebody already invited you?',
    useCodeInstead: 'Use your code instead',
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
