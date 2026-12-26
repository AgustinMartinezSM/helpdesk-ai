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
    today: 'Today',
    tickets: 'Tickets',
    people: 'People',
    organization: 'Organization',
    accountMenu: 'Account menu',
    account: 'Account',
    skipToContent: 'Skip to content',
    signIn: 'Sign in',
    signOut: 'Sign out',
    tagline: 'HelpDesk AI — help desk for internal requests',
    darkTheme: 'Dark theme',
    currentOrganization: 'Current organization',
    switchFailed: 'Could not switch',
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
    wrongCredentials: 'Invalid credentials. Check your email and password.',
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
    emailInvalid: 'Enter a valid email address.',
    passwordTooShort: 'Use at least {min} characters.',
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
    similarTitle: 'There may already be a ticket for this',
    similarHint:
      'If it is the same problem, add a comment there. If not, carry on.',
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
    lead: 'Everything in HelpDesk AI belongs to an organization: the people, the branches they work from, the support teams that resolve requests. This creates yours, and makes you its owner.',
    nameHint:
      'An administrator can change this name later. The internal key derived from it now cannot change, so pick something you recognise. Nobody else can see the organization until you invite them.',
    submit: 'Create organization',
  },
  /** Membership status, keyed by what organizations-service stores. */
  membershipStatus: {
    active: 'Active',
    suspended: 'Suspended',
    /** `deactivated` on the wire; "Removed" is what the product calls it. */
    deactivated: 'Removed',
    invited: 'Invited',
  },
  people: {
    title: 'People',
    loading: 'Loading people',
    loadFailed: 'Load failed',
    /** Two forms, because English and Spanish both split at one. */
    countOne: '{count} member',
    countOther: '{count} members',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to see the people in your organization.',
    signIn: 'Sign in',
    noOrganizationTitle: 'You are not part of an organization yet',
    noOrganizationBody:
      'If somebody gave you an invitation code, you can use it to join.',
    useCode: 'Use an invitation code',
    forbiddenTitle: 'You do not manage people here',
    forbiddenBody:
      'Ask an administrator of your organization if you need access to the directory.',
    inviteHeading: 'Invite someone',
    inviteFormLabel: 'invite form',
    email: 'Email address',
    emailPlaceholder: 'colleague@company.com',
    role: 'Role',
    createInvitation: 'Create invitation',
    inviteFailed: 'Could not invite',
    codePanelLabel: 'Invitation code',
    /** `{email}` is emphasised, `{date}` is not — see formatParts. */
    codeIntro:
      'Give this code to {email}. It works once and expires on {date}.',
    copyCode: 'Copy code',
    done: 'Done',
    /** `{role}` is the role template, already localized. */
    codeWarning:
      'We did not send this anywhere. Pass it on yourself, and keep it private — anyone holding it can join as {role}. You will not be able to see it again.',
    invitations: 'Invitations',
    loadingInvitations: 'Loading invitations',
    noInvitations: 'No invitations yet.',
    revoke: 'Revoke',
    revokeQuestion: 'Revoke it?',
    revokeFailed: 'Could not revoke',
    members: 'Members',
    loadingMembers: 'Loading members',
    manage: 'Manage',
    close: 'Close',
    nobodyElse:
      'Nobody else is here yet. Invitations you create will show above until they are used.',
    invitationCreated: 'Invitation created for {email}.',
    invitationRevoked: 'Invitation for {email} revoked.',
  },
  /** Invitation state, derived rather than stored — see `invitationState`. */
  invitationState: {
    expired: 'Expired',
    pending: 'Pending',
    accepted: 'Accepted',
    revoked: 'Revoked',
  },
  memberAdmin: {
    loadFailed: 'Load failed',
    requestFailed: 'Request failed',
    role: 'Role',
    saveRole: 'Save role',
    /** `{name}` is the member; `{role}` the new template. */
    roleChanged: '{name} is now {role}.',
    membershipGroup: 'Membership',
    suspend: 'Suspend',
    suspendQuestion: 'Suspend them?',
    suspendSubject: 'the membership of {name}',
    suspended: '{name} is suspended.',
    reinstate: 'Reinstate',
    reinstated: '{name} is active again.',
    remove: 'Remove',
    removeQuestion: 'Remove them from the organization?',
    removeSubject: '{name} from the organization',
    removed: '{name} was removed from the organization.',
    delayNote:
      'A membership change applies the next time they sign in or their session refreshes — up to fifteen minutes.',
    branchesGroup: 'Branches',
    branches: 'Branches',
    archivedSuffix: ' (archived)',
    saveBranches: 'Save branches',
    branchesUpdated: 'Branches updated for {name}.',
  },
  importPanel: {
    failed: 'Import failed',
    templateDownloaded: 'Template downloaded.',
    chooseFile: 'Choose a CSV file',
    codesLabel: 'Invitation codes',
    heading: 'Import from a file',
    /** Said before they start: the same out-of-band delivery, multiplied. */
    note: 'This creates an invitation for each row and sends nothing. You will get one code per person to pass on yourself, and you will not be able to see them again.',
    downloadTemplate: 'Download template',
    /** The column names are rendered as code — see formatParts. */
    columnsHint:
      'Columns: {columns}. Only {emailColumn} is required. A branch or department that does not already exist is reported as an error — nothing is created from a spelling.',
    check: 'Check the file',
    inviteOne: 'Invite {count} person',
    inviteOther: 'Invite {count} people',
    dryRunSummary:
      '{total} row(s) checked: {invited} to invite, {skipped} already here, {failed} with problems. Nothing has been created yet.',
    appliedSummary:
      '{invited} invited, {skipped} skipped, {failed} with problems.',
    line: 'Line {line}',
    downloadFailures: 'Download the rows that failed',
    codeIntro:
      'One code per person. Copy them now — this is the only time they exist.',
    moreFailures: '{count} more in the report.',
  },
  organization: {
    loadFailed: 'Load failed',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to set up your organization.',
    signIn: 'Sign in',
    noOrganizationTitle: 'You are not part of an organization yet',
    noOrganizationBody:
      'If somebody gave you an invitation code, you can use it to join.',
    useCode: 'Use an invitation code',
    forbiddenTitle: 'You do not manage this organization',
    forbiddenBody:
      'Ask an administrator if you need to see or change its branches and support teams.',
    addBranch: 'Add a branch',
    branchFormLabel: 'branch form',
    code: 'Code',
    branchCodePlaceholder: 'store-12',
    name: 'Name',
    branchNamePlaceholder: 'Store 12',
    registerBranch: 'Register branch',
    registerFailed: 'Could not register it',
    branches: 'Branches',
    /** Two forms, like the member count. */
    branchCountOne: '{count} branch',
    branchCountOther: '{count} branches',
    /** Said before the code is chosen, not after it cannot be changed. */
    branchCodeHint:
      'The code identifies this branch everywhere and cannot be changed later. The name can.',
    teamCodeHint:
      'The code identifies this team everywhere and cannot be changed later. A new team starts serving the whole organization; you can narrow it to certain branches afterwards.',
    loadingBranches: 'Loading branches',
    archived: 'Archived',
    archive: 'Archive',
    reopen: 'Reopen',
    open: 'Open',
    close: 'Close',
    supportTeams: 'Support teams',
    /** The ADR 0022 distinction, on the one screen showing both words. */
    supportTeamsHint:
      'A support team is the group that resolves tickets. It belongs to the organization rather than to a branch, so one team can serve every branch, several, or just one. This is not a department: a department says where somebody works, a support team says what they fix.',
    addTeam: 'Add a support team',
    teamFormLabel: 'support team form',
    teamCodePlaceholder: 'it',
    teamNamePlaceholder: 'IT support',
    createTeam: 'Create support team',
    createFailed: 'Could not create it',
    loadingTeams: 'Loading support teams',
    saveFailed: 'Could not save',
    branchIncomplete: 'A branch needs a code and a name.',
    teamIncomplete: 'A support team needs a code and a name.',
    branchRegistered: '{name} registered.',
    teamCreated: '{name} created. It serves the whole organization.',
    teamArchived:
      '{name} archived. Its people stop seeing its tickets when their sessions renew.',
    teamReopened: '{name} is working again.',
    branchArchived: '{name} archived.',
    branchReopened: '{name} is open again.',
    noBranches:
      'No branches yet. Register the places your organization works from, and people can be assigned to them.',
    noTeams:
      'No support teams yet. Create one for each group that resolves tickets — one central team is enough to start, and it will serve every branch.',
  },
  identityPanel: {
    heading: 'Name',
    formLabel: 'organization name form',
    name: 'Organization name',
    /** The slug is rendered as code beside it — see formatParts. */
    hint: 'This is the name people see. Its internal key, {slug}, does not change — anything that already points at this organization keeps working.',
    save: 'Save name',
    failed: 'Could not save the name',
    tooShort: 'An organization needs a name of at least two characters.',
  },
  branchPanel: {
    loadFailed: 'Load failed',
    requestFailed: 'Request failed',
    departments: 'Departments',
    servicePoints: 'Service points',
    loading: 'Loading…',
    none: 'None yet.',
    restore: 'Restore',
    archive: 'Archive',
    newDepartment: 'New department',
    departmentPlaceholder: 'Electronics',
    code: 'Code',
    stationCodePlaceholder: 'cashier-2',
    name: 'Name',
    stationNamePlaceholder: 'Cashier station 2',
    archivedNotice:
      'This branch is archived, so nothing inside it can be used for new tickets. Its departments and service points are kept as they were, and reopening the branch restores all of it.',
    servicePointHint:
      'A service point is a place — the till, not the cashier. It has no login of its own; people sign in as themselves and say where they are.',
    add: 'Add',
    departmentAdded: 'Department added to {branch}.',
    servicePointAdded: 'Service point added to {branch}.',
    updated: '{name} updated.',
    addDepartmentLabel: 'add department to {branch}',
    addServicePointLabel: 'add service point to {branch}',
  },
  teamPanel: {
    loadFailed: 'Load failed',
    requestFailed: 'Request failed',
    /** `{team}` is the team's name. */
    peopleLabel: 'People in {team}',
    people: 'People',
    nobodyToAdd: 'Nobody to add yet.',
    savePeople: 'Save people',
    coverageLabel: 'Coverage of {team}',
    coverage: 'Coverage',
    loading: 'Loading {team}',
    archivedNotice:
      'This team is archived. Its people and its coverage are kept exactly as they are, and reopening it restores all of them — but while it is archived nobody sees its tickets and no ticket can be routed to it.',
    peopleHint:
      'These are the people who resolve this team’s tickets. This is separate from any department: working in a department says where somebody works, not what they fix.',
    peopleFailed:
      'The list of people could not be loaded, so members cannot be changed here.',
    membersSaved: '{team} members saved.',
    removalDelay:
      'Somebody removed here keeps seeing this team’s tickets until their session renews.',
    coverageAll:
      'No branch selected, so this team serves the whole organization — the central-team case.',
    coverageOne:
      'This team serves only the branch selected below. A ticket filed anywhere else cannot be routed to it, and neither can a ticket filed under no branch at all.',
    coverageOther:
      'This team serves only the {count} branches selected below. A ticket filed anywhere else cannot be routed to it, and neither can a ticket filed under no branch at all.',
    branchesFailed:
      'Branches could not be loaded, so coverage cannot be changed here.',
    noBranches:
      'There are no branches yet, so this team serves the whole organization.',
    nowEverywhere: '{team} now serves the whole organization.',
    coverageSaved: '{team} coverage saved.',
    saveCoverage: 'Save coverage',
    serveEverywhere: 'Serve the whole organization',
  },
  ownershipPanel: {
    heading: 'Ownership',
    loadingPeople: 'Loading people',
    handItTo: 'Hand it to',
    choose: 'Choose a member…',
    /** `{organization}` is the current organization's name. */
    hint: 'They become the owner immediately, and you become an administrator — you stay in {organization} and keep every permission you have now. Only they will be able to transfer it after that.',
    transfer: 'Transfer ownership',
    /** `{person}` and `{organization}` are filled in by the caller. */
    question: 'Give {person} ownership of {organization}?',
    confirm: 'Yes, transfer it',
    subject: 'Transfer ownership of {organization} to {person}',
    failed: 'Could not transfer ownership',
    lead: "You own {organization}. The owner is the one person who can hand the organization to somebody else — nobody can change or remove the owner's membership, including another administrator.",
    peopleFailed:
      'The list of people could not be loaded, so ownership cannot be transferred here right now.',
    nobodyElse:
      'There is nobody else here yet. Invite a colleague first, and you can hand the organization to them once they have joined.',
  },
  /**
   * Action labels for MOVING a ticket into each status — not the status names
   * themselves, which are `ticketStatus`. English blurs the two ("Close" the
   * verb, "Closed" the state); Spanish cannot, and keeping them apart here is
   * what lets each language say what it needs to.
   */
  ticketTransition: {
    open: 'Reopen',
    in_progress: 'Start progress',
    resolved: 'Resolve',
    closed: 'Close',
  },
  ticketDetail: {
    notFound: 'This request does not exist, or you cannot see it.',
    loading: 'Loading ticket',
    loadFailed: 'Load failed',
    signedOutTitle: 'You are not signed in',
    signedOutBody: 'Sign in to see this ticket.',
    signIn: 'Sign in',
    back: 'Tickets',
    /** `{when}` is already a relative phrase from lib/format. */
    created: 'Created {when}',
    assigned: 'Assigned',
    unassigned: 'Unassigned',
    progress: 'Progress',
    /** Under a stage the request has not reached. */
    similarTitle: 'It may be the same problem as',
    similarHint: 'They share words and place. Check before working twice.',
    stagePending: 'Not yet',
    changeStatus: 'Change status',
    confirmAndClose: 'Confirm fix and close',
    commentFailed: 'Comment failed',
    updateFailed: 'Update failed',
    comments: 'Comments',
    noComments: 'No comments yet.',
    internalNote: 'Internal note',
    you: 'You',
    addComment: 'Add a comment',
    commentFormLabel: 'add comment form',
    submitComment: 'Comment',
    history: 'History',
  },
  /**
   * History entries, keyed by the action tickets-service stores.
   *
   * These used to be produced by a `humanizeAction` helper that replaced
   * underscores and capitalised the first letter — which is not a translation
   * strategy, it is English-shaped string surgery that would have left the
   * timeline in English on a Spanish page.
   */
  ticketHistory: {
    created: 'Created',
    status_changed: 'Status changed',
    priority_changed: 'Priority changed',
    assigned: 'Assigned',
    comment_added: 'Comment added',
  },
  today: {
    title: 'Today',
    loading: 'Loading today',
    signedOutBody: 'Sign in to see what is waiting.',
    staffOnlyTitle: 'This screen is for whoever solves the tickets',
    staffOnlyBody: 'Yours are all in the ticket list.',
    goToTickets: 'See my tickets',
    /** Headlines. `{count}` is spelled out up to ten. */
    waitingNone: 'Every ticket has somebody on it',
    waitingOne: 'One ticket is waiting for somebody to take it',
    waitingMany: '{count} tickets are waiting for somebody to take them',
    numbers: 'zero one two three four five six seven eight nine ten',
    summary: 'With somebody on it: {taken}. Resolved today: {resolved}.',
    decide: 'To decide',
    decideEmpty: 'Nothing to decide. Good time for a coffee.',
    underway: 'Under way and resolved today',
    underwayEmpty: 'Nothing is moving yet.',
    noNews: 'No news since {when}',
    askForNews: 'Ask for news',
    giveNews: 'Give news',
    newsDraft: 'Any news on this?',
    byBranch: 'By branch',
    noBranch: 'No branch',
    upToDate: 'Up to date',
    byPerson: 'Who has what',
    nobody: 'Nobody',
    truncated:
      'There are more tickets than fit here. These are the newest {shown} of each status.',
    seeAll: 'See every ticket',
  },
  ticketAssignee: {
    /** `{name}` is the person who has the ticket. */
    has: '{name} has it',
    you: 'You',
    youHave: 'You have it',
    someone: 'Somebody has it',
    nobody: 'Nobody has it',
    assign: 'Assign',
    change: 'Change',
    take: 'I’ll take it',
    choose: 'Who takes it?',
    load: '{count} assigned',
    release: 'Leave it with nobody',
    cancel: 'Cancel',
    loading: 'Looking for who can take it…',
    onlyYou: 'The list of people could not be loaded. You can still take it.',
    done: '{name} has “{title}” now.',
    doneYou: 'You have “{title}” now.',
    released: 'Nobody has “{title}” now.',
    failed: 'Could not assign',
  },
  ticketRouting: {
    heading: 'Support team',
    notRouted: 'Not routed to a team yet.',
    routedInvisible: 'Routed to a team you cannot see.',
    routeTo: 'Route to',
    noTeam: 'No team',
    save: 'Save',
    cleared: 'Routing cleared.',
    /** `{team}` is the team's name. */
    routed: 'Routed to {team}.',
    /** Used when the team was routed but its name is not readable. */
    theTeam: 'the team',
    routeFailed: 'Could not route',
    noTeamsHint:
      'There are no active support teams to route to yet. You can create one from the Organization screen.',
    scopeHint:
      'A team that only covers certain branches can take this ticket only if it was filed under one of them.',
  },
  ai: {
    heading: 'Help from Helpi',
    lead: 'Suggestions for you to review. Nothing changes on the ticket until you decide it.',
    generate: 'Generate',
    regenerate: 'Regenerate',
    /** `{action}` is Generate/Regenerate, `{task}` the task's name. */
    actionLabel: '{action} {task}',
    failed: 'The suggestion could not be generated',
    unavailable: 'AI assistance is unavailable',
    limitPerson:
      'You have used all your questions to Helpi for now. You can ask again in {wait}.',
    limitOrganization:
      'Your company has used all its questions to Helpi for today. They renew in {wait}.',
    limitUnavailable:
      'Helpi cannot answer right now. The ticket still works as usual; try again in a while.',
    taskSummary: 'Summary',
    taskClassification: 'Category',
    taskPriority: 'Priority',
    taskReply: 'Reply draft',
    hintSummary: 'The thread condensed to what you need before reading it.',
    hintClassification: 'A suggested category, with the words it was based on.',
    hintPriority:
      'An urgency estimate to compare against the current priority.',
    hintReply: 'A first response for you to review, edit and send yourself.',
    /**
     * The disclosure ADR 0009 requires, and its wording is load-bearing:
     * `{model}` is rendered as code inside the sentence.
     */
    noticeLocalLead: 'No language model is connected.',
    noticeLocalBody:
      ' Answers come from {model}, a deterministic keyword-and-template provider that ships with the service so this feature can be used and tested end to end. Treat the wording as a placeholder, not as a model’s opinion.',
    noticeDemo:
      'No model runs in this demo. These answers were prepared in advance for the example requests.',
    noticeRemote:
      'Answers come from {provider} using {model}. Every suggestion is reviewed by you before it reaches anyone.',
    pending: 'Asking the provider…',
    notGenerated: 'Not generated yet.',
    readAll: 'Have Helpi read it',
    readAllNote: 'Asks for whatever is missing, all at once.',
    applyPriority: 'Set to {priority}',
    prioritySame: 'It is the priority the ticket already has.',
    priorityApplied: 'Priority changed to {priority}.',
    useDraft: 'Use this draft',
    draftUsed: 'The draft is in the comment box. Read it before sending it.',
    followUp: 'Suggested question: {question}',
    confidence: 'provider confidence {percent}%',
    noTokens: 'no tokens',
  },
  importFailure: {
    emailMissing: 'No email address in this row.',
    emailMalformed: '"{value}" does not look like an email address.',
    duplicate: 'Already in this file on line {line}.',
    roleUnknown: 'There is no role called "{value}".',
    roleNotGrantable: 'You cannot grant the role "{value}".',
    branchUnknown: 'There is no branch called "{value}".',
    branchArchived: 'The branch "{value}" is archived.',
    departmentWithoutBranch:
      '"{value}" needs a branch — a department belongs to one.',
    departmentUnknown: '"{branch}" has no department called "{value}".',
    departmentWrongBranch:
      '"{value}" is a department of another branch, not "{branch}".',
  },
  ticketHistoryDetail: {
    toTeam: 'to a support team',
    fromTeam: 'no support team',
    toPerson: 'to a person',
    fromPerson: 'nobody',
    internal: 'internal note',
  },
  aiCategory: {
    access: 'Access',
    hardware: 'Equipment',
    software: 'Software',
    network: 'Network',
    billing: 'Billing',
    other: 'Other',
  },
  common: {
    /** Shown when a request fails and the server said nothing usable. */
    somethingWentWrong: 'Something went wrong',
    copy: 'Copy',
    copied: 'Copied',
    copiedAnnouncement: '{label} to the clipboard.',
    copyFailedHelp:
      'Could not reach the clipboard. Select the text and copy it manually.',
    copyFailed: 'Copy failed.',
    offline: 'No connection. Check your internet and try again.',
    tooManyAttempts: 'Too many attempts. Wait a minute and try again.',
    unavailable:
      'The service is not answering right now. Try again in a moment.',
    retry: 'Try again',
    languageTag: 'en-US',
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
