/**
 * Browser-side client for the BFF people endpoints — the directory from
 * users-service and invitations from organizations-service, both behind the
 * one /people prefix.
 *
 * Every call carries the in-memory access token. Refusals arrive with their
 * status intact and callers must distinguish them: a 403 means the person
 * lacks the permission (or lost it in the last few minutes, since the
 * session's permission list is a snapshot — ADR 0020), while a 404 on an
 * invitation deliberately means BOTH "no such row" and "not yours". Never
 * rewrite one into the other for a friendlier message; the ambiguity is the
 * server's security design, not an oversight.
 */

import { format } from './dictionaries';
import { enUS, type ProductDictionary } from './dictionaries/en-US';

const BFF_URL = process.env.NEXT_PUBLIC_BFF_URL ?? 'http://localhost:3001';

export type MembershipStatus =
  'active' | 'suspended' | 'deactivated' | 'invited';

export interface DirectoryPerson {
  userId: string;
  email: string;
  displayName: string;
  preferredName: string | null;
  phone: string | null;
  registeredAt: string;
  /** Which template the membership carries. Display only. */
  roleTemplate?: string;
  /** Present since the listing can be asked for non-active members. */
  status?: MembershipStatus;
}

export interface OrganizationBranch {
  id: string;
  code: string;
  name: string;
  status: 'active' | 'archived';
}

export type InvitationStatus = 'pending' | 'accepted' | 'revoked';

export interface Invitation {
  id: string;
  inviteeEmail: string;
  roleTemplate: string;
  status: InvitationStatus;
  /** Derived server-side at read time; only ever true while pending. */
  expired: boolean;
  invitedByUserId: string;
  expiresAt: string;
  acceptedByUserId: string | null;
  acceptedAt: string | null;
  createdAt: string;
}

/** The issue response, and the only place the code ever exists. */
export interface IssuedInvitation extends Invitation {
  code: string;
}

export interface InvitationPreview {
  organizationId: string;
  organizationName: string;
  roleTemplate: string;
  expiresAt: string;
}

export interface AcceptedInvitation {
  organizationId: string;
  roleTemplate: string;
  /** False when the person already belonged; their role was left alone. */
  membershipCreated: boolean;
}

export class PeopleApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'PeopleApiError';
  }
}

async function call<T>(
  accessToken: string,
  method: 'GET' | 'POST' | 'PATCH',
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(`${BFF_URL}${path}`, {
    method,
    headers: {
      authorization: `Bearer ${accessToken}`,
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    // See the note above call(): no invented prose.
    let message = '';
    try {
      const parsed = (await response.json()) as { message?: string | string[] };
      // Two shapes reach here: a validation pipe answers with string[], a
      // domain error filter with a string.
      message = Array.isArray(parsed.message)
        ? parsed.message.join(', ')
        : (parsed.message ?? message);
    } catch {
      // keep the generic message
    }
    throw new PeopleApiError(message, response.status);
  }

  return (await response.json()) as T;
}

/**
 * The directory. Without `status` the server answers ACTIVE members only —
 * the default every other caller depends on. A management screen asks for
 * 'all', because a suspended colleague who has vanished cannot be reinstated.
 */
export function listPeople(
  accessToken: string,
  status?: MembershipStatus | 'all',
): Promise<DirectoryPerson[]> {
  const query = status ? `?status=${status}` : '';
  return call(accessToken, 'GET', `/people${query}`);
}

/** Templates that may be assigned. Same list the invite form offers. */
export function changeMemberRole(
  accessToken: string,
  userId: string,
  roleTemplate: string,
): Promise<{ userId: string; roleTemplate: string; version: number }> {
  return call(
    accessToken,
    'PATCH',
    `/people/${encodeURIComponent(userId)}/role`,
    { roleTemplate },
  );
}

/**
 * Suspend, reinstate or remove. Removal is `deactivated` — the row stays, and
 * since Sprint 9.10 a removed person can be brought back.
 *
 * The change is NOT immediate for the person affected: their outstanding
 * access token keeps working until it expires (ADR 0014). Callers must not
 * describe this as cutting somebody off.
 */
export function changeMemberStatus(
  accessToken: string,
  userId: string,
  status: MembershipStatus,
): Promise<{ userId: string; status: MembershipStatus; version: number }> {
  return call(
    accessToken,
    'PATCH',
    `/people/${encodeURIComponent(userId)}/status`,
    { status },
  );
}

/**
 * The branch picker's source. It lives under /organization because that is
 * where the branches themselves are managed (Sprint 9.11) — one door per
 * resource, whichever screen happens to be asking.
 */
export function listBranches(
  accessToken: string,
): Promise<OrganizationBranch[]> {
  return call(accessToken, 'GET', '/organization/branches');
}

export function listMemberBranches(
  accessToken: string,
  userId: string,
): Promise<{ userId: string; branchIds: string[] }> {
  return call(
    accessToken,
    'GET',
    `/people/${encodeURIComponent(userId)}/branches`,
  );
}

/** A replace, not a delta: anything absent from `branchIds` is removed. */
export function setMemberBranches(
  accessToken: string,
  userId: string,
  branchIds: string[],
): Promise<{ userId: string; branchIds: string[] }> {
  return call(
    accessToken,
    'PATCH',
    `/people/${encodeURIComponent(userId)}/branches`,
    { branchIds },
  );
}

export function listInvitations(
  accessToken: string,
  filter: { status?: InvitationStatus } = {},
): Promise<Invitation[]> {
  const query = filter.status ? `?status=${filter.status}` : '';
  return call(accessToken, 'GET', `/people/invitations${query}`);
}

/**
 * The response carries the one-time code. Callers must hold it in component
 * state and show it once — it is not stored anywhere and no endpoint can
 * return it again.
 */
export function issueInvitation(
  accessToken: string,
  input: { inviteeEmail: string; roleTemplate: string },
): Promise<IssuedInvitation> {
  return call(accessToken, 'POST', '/people/invitations', input);
}

export function revokeInvitation(
  accessToken: string,
  invitationId: string,
): Promise<Invitation> {
  return call(
    accessToken,
    'POST',
    `/people/invitations/${encodeURIComponent(invitationId)}/revoke`,
  );
}

/** Reads what a code would get you, without spending it. */
export function previewInvitation(
  accessToken: string,
  code: string,
): Promise<InvitationPreview> {
  return call(accessToken, 'POST', '/people/invitations/preview', { code });
}

/**
 * Spends the code. The caller's CURRENT token still carries no organization
 * afterwards — accepting does not re-mint it — so a successful accept must be
 * followed by a session refresh or the person appears to belong nowhere.
 */
export function acceptInvitation(
  accessToken: string,
  code: string,
): Promise<AcceptedInvitation> {
  return call(accessToken, 'POST', '/people/invitations/accept', { code });
}

/**
 * Templates an admin may hand out, whether by invitation or by changing an
 * existing membership. `owner` is absent because the server refuses it in
 * both directions: nobody can grant it, and nobody holding it can be
 * administered (ADR 0021).
 */
/**
 * Role templates the signed-in person may hand out, answered per actor by the
 * server from their stored membership (Sprint 9.14).
 *
 * This replaced a hardcoded array here. That array listed everything except
 * `owner` and matched the server by coincidence, and it was wrong per actor
 * regardless: somebody whose own template could grant none of them was still
 * offered all seven and refused on submit, after typing an email address.
 */
export function listGrantableRoleTemplates(
  accessToken: string,
): Promise<string[]> {
  return call<{ roleTemplates: string[] }>(
    accessToken,
    'GET',
    '/people/role-templates',
  ).then((body) => body.roleTemplates);
}

/**
 * Active members as candidates for a support team, by the narrow key
 * (`people.read_assignable`). Deliberately not the directory: no role, no
 * status, no phone, and suspended people are absent rather than filtered.
 */
export interface AssignableCandidate {
  userId: string;
  name: string;
  email: string;
}

export function listAssignableCandidates(
  accessToken: string,
): Promise<AssignableCandidate[]> {
  return call(accessToken, 'GET', '/people/assignable');
}

/**
 * The product's word for a template, in the reader's language.
 *
 * Takes the dictionary rather than reading a context, so it stays a PURE
 * FUNCTION: it is called from render code and from specs alike, and a hook
 * would have made the second impossible without a provider. Sprint 10.9 moved
 * the words themselves into the dictionary; the separation they rest on is
 * Sprint 9.14's and older than i18n — the key is data in
 * `memberships.role_template`, the label is presentation.
 *
 * An unknown key still falls back to ITSELF rather than to "Member", so a
 * template added server-side shows up as something a reader can report
 * instead of vanishing into a generic word.
 */
export function roleLabel(
  dictionary: ProductDictionary,
  template: string | undefined,
): string {
  if (!template) {
    return dictionary.roleTemplate.unknown;
  }
  return (
    (dictionary.roleTemplate as Record<string, string>)[template] ?? template
  );
}

/**
 * The product's word for a LEGACY GLOBAL ROLE — a different vocabulary from
 * the one above, and Sprint 10.8 found out the hard way that one function
 * cannot serve both.
 *
 * `users.roles` is the pre-tenancy account attribute (`user`, `agent`,
 * `admin`). It authorizes NOTHING since phase 8 removed the `roles` claim;
 * the Account screen keeps showing it as a fact about the account, which is
 * fine — showing it through the TEMPLATE map was not. Only `agent` exists in
 * both vocabularies, so routing these through `roleLabel` looked right while
 * every freshly registered account, which is `user`, printed the raw key.
 */
export function globalRoleLabel(
  dictionary: ProductDictionary,
  role: string | undefined,
): string {
  if (!role) {
    return dictionary.roleTemplate.unknown;
  }
  return (dictionary.globalRole as Record<string, string>)[role] ?? role;
}

/* Bulk import (Sprint 9.15). The file travels as text in a JSON field, not as
 * multipart: the gateway client speaks JSON, and a payload this size does not
 * justify a new transport through three processes. */

export type ImportRowFailure =
  | { code: 'email_missing' }
  | { code: 'email_malformed'; value: string }
  | { code: 'duplicate_in_file'; value: string; firstSeenOnLine: number }
  | { code: 'role_unknown'; value: string }
  | { code: 'role_not_grantable'; value: string }
  | { code: 'branch_unknown'; value: string }
  | { code: 'branch_archived'; value: string }
  | { code: 'department_without_branch'; value: string }
  | { code: 'department_unknown'; value: string; branch: string }
  | { code: 'department_wrong_branch'; value: string; branch: string };

export type ImportRowOutcome =
  | { status: 'invited'; code: string }
  | { status: 'would_invite' }
  | { status: 'already_invited' }
  | { status: 'already_member' }
  | { status: 'failed'; reason: ImportRowFailure };

export interface ImportRowResult {
  /** 1-based and counting the header, so it matches the spreadsheet. */
  line: number;
  email: string;
  outcome: ImportRowOutcome;
}

export interface ImportSummary {
  dryRun: boolean;
  total: number;
  invited: number;
  alreadyInvited: number;
  alreadyMember: number;
  failed: number;
}

export interface ImportResult {
  summary: ImportSummary;
  rows: ImportRowResult[];
}

export function getImportTemplate(
  accessToken: string,
): Promise<{ filename: string; csv: string }> {
  return call(accessToken, 'GET', '/people/import/template');
}

/** Reports what the file WOULD do. Writes nothing. */
export function previewImport(
  accessToken: string,
  csv: string,
): Promise<ImportResult> {
  return call(accessToken, 'POST', '/people/import/preview', { csv });
}

/**
 * Applies the file. Per row, no batch rollback, safe to re-run — a second run
 * of the same file reports every row as already invited or already a member.
 */
export function applyImport(
  accessToken: string,
  csv: string,
): Promise<ImportResult> {
  return call(accessToken, 'POST', '/people/import', { csv });
}

/** One row's outcome, in the words an administrator can act on. */
export function importFailureMessage(
  reason: ImportRowFailure,
  messages: ProductDictionary['importFailure'] = enUS.importFailure,
): string {
  switch (reason.code) {
    case 'email_missing':
      return messages.emailMissing;
    case 'email_malformed':
      return format(messages.emailMalformed, { value: reason.value });
    case 'duplicate_in_file':
      return format(messages.duplicate, { line: reason.firstSeenOnLine });
    case 'role_unknown':
      return format(messages.roleUnknown, { value: reason.value });
    case 'role_not_grantable':
      return format(messages.roleNotGrantable, { value: reason.value });
    case 'branch_unknown':
      return format(messages.branchUnknown, { value: reason.value });
    case 'branch_archived':
      return format(messages.branchArchived, { value: reason.value });
    case 'department_without_branch':
      return format(messages.departmentWithoutBranch, { value: reason.value });
    case 'department_unknown':
      return format(messages.departmentUnknown, {
        value: reason.value,
        branch: reason.branch,
      });
    case 'department_wrong_branch':
      return format(messages.departmentWrongBranch, {
        value: reason.value,
        branch: reason.branch,
      });
  }
}

/**
 * The failed rows, as a file the administrator fixes and re-uploads.
 *
 * Built in the browser from the response the server already returned: no
 * temporary file, nothing stored, nothing to expire. The `error` column is
 * added on the end so the file stays readable by the same parser once it is
 * removed — and re-uploading it with the column still there is refused, which
 * is the honest outcome of an unknown header.
 */
export function buildErrorReport(
  rows: ImportRowResult[],
  messages: ProductDictionary['importFailure'] = enUS.importFailure,
): string {
  const failed = rows.filter((row) => row.outcome.status === 'failed');
  const lines = failed.map((row) => {
    const reason =
      row.outcome.status === 'failed'
        ? importFailureMessage(row.outcome.reason, messages)
        : '';
    return [row.line, row.email, reason]
      .map((field) => `"${String(field).replaceAll('"', '""')}"`)
      .join(',');
  });
  return ['line,email,error', ...lines].join('\n') + '\n';
}
