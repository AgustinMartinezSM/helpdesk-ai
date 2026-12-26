import { listAssignableCandidates, listPeople } from './people';
import { can, PERMISSIONS } from './permissions';
import type { BrowserSession } from './session';

export interface Assignee {
  userId: string;
  name: string;
  /** False for somebody who can be named but not given work. */
  canTake: boolean;
}

/** Roles that never hold a ticket. The server refuses them as well. */
const NEVER_TAKE = ['requester', 'auditor'];

/**
 * The people of the organization, as far as the caller may know them. Rejects
 * for whoever may read neither list; they can still take tickets themselves.
 */
export async function listAssignees(
  session: BrowserSession,
): Promise<Assignee[]> {
  if (can(session, PERMISSIONS.PEOPLE_READ)) {
    const people = await listPeople(session.accessToken, 'all');
    return people.map((person) => ({
      userId: person.userId,
      name: person.preferredName || person.displayName || person.email,
      canTake:
        person.status === 'active' &&
        !NEVER_TAKE.includes(person.roleTemplate ?? ''),
    }));
  }
  if (can(session, PERMISSIONS.PEOPLE_READ_ASSIGNABLE)) {
    const people = await listAssignableCandidates(session.accessToken);
    return people.map(({ userId, name, email }) => ({
      userId,
      name: name || email,
      canTake: true,
    }));
  }
  return [];
}
