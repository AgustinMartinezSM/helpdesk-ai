'use client';

import { useState } from 'react';
import { useDictionary } from '../../../../components/dictionary-context';
import { format } from '../../../../lib/dictionaries';
import { Card } from '../../../../components/ui/card';
import { ConfirmAction } from '../../../../components/ui/confirm-action';
import { FormError, Select } from '../../../../components/ui/field';
import { Skeleton } from '../../../../components/ui/skeleton';
import { roleLabel, type DirectoryPerson } from '../../../../lib/people';
import { transferOwnership } from '../../../../lib/organization';
import styles from './page.module.css';

export interface OwnershipPanelProps {
  accessToken: string;
  organizationName: string;
  /**
   * The active directory, or null when it could not be read. Null is rendered
   * as a stated problem rather than as an empty picker: "nobody works here" and
   * "the list did not load" must not look the same on a screen whose next
   * control gives the organization away.
   */
  people: DirectoryPerson[] | null;
  /** The signed-in person, so the current owner is not offered to themselves. */
  viewerUserId: string;
  /**
   * Runs after the backend confirms. The page refreshes the session and
   * re-reads the organization from it — this panel never assumes the transfer
   * happened.
   */
  onTransferred: (message: string) => Promise<void> | void;
}

/**
 * Handing the organization to somebody else.
 *
 * Rendered only when the server said `viewerIsOwner`, which is read fresh
 * rather than taken from the session's permission snapshot — an owner and an
 * administrator carry identical permissions, so the snapshot could not tell
 * them apart even when it is current.
 *
 * NOTHING IS OPTIMISTIC HERE. The list is not re-ordered, the labels do not
 * change and no state is assumed until the request resolves; on success the
 * page refreshes the session, because the person who just confirmed is no
 * longer the owner and their token still says they are.
 */
export function OwnershipPanel({
  accessToken,
  organizationName,
  people,
  viewerUserId,
  onTransferred,
}: OwnershipPanelProps) {
  const dict = useDictionary();
  const [selected, setSelected] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  // Active members other than the person reading the screen — who, on this
  // panel, is by definition the current owner. The server enforces all of
  // this again; the filter exists so nobody is offered a choice that will be
  // refused (Sprint 9.14's lesson about pickers that offer what they cannot
  // deliver).
  const candidates = (people ?? []).filter(
    (person) => person.userId !== viewerUserId,
  );
  const chosen = candidates.find((person) => person.userId === selected);

  async function confirm() {
    if (working || !chosen) {
      return;
    }
    setWorking(true);
    setError(null);
    try {
      await transferOwnership(accessToken, chosen.userId);
      setSelected('');
      await onTransferred(
        `${chosen.displayName} owns ${organizationName} now. You are an administrator.`,
      );
    } catch (failure) {
      // A 409 means the ownership moved while this screen was open, and a 403
      // means it already had. Both are shown as the server worded them: a
      // friendlier rewrite here would flatten the difference between "try
      // again" and "this is no longer yours".
      setError(
        failure instanceof Error && failure.message
          ? failure.message
          : dict.ownershipPanel.failed,
      );
    } finally {
      setWorking(false);
    }
  }

  return (
    <Card className={styles.createCard}>
      <h2 className={styles.sectionTitle}>{dict.ownershipPanel.heading}</h2>
      <p className={styles.hint}>
        {format(dict.ownershipPanel.lead, { organization: organizationName })}
      </p>

      {people === null ? (
        <FormError>{dict.ownershipPanel.peopleFailed}</FormError>
      ) : people.length === 0 ? (
        <div role="status" aria-label={dict.ownershipPanel.loadingPeople}>
          <Skeleton width="60%" height="1rem" />
        </div>
      ) : candidates.length === 0 ? (
        <p className={styles.empty}>{dict.ownershipPanel.nobodyElse}</p>
      ) : (
        <div className={styles.createForm}>
          <Select
            id="ownership-successor"
            label={dict.ownershipPanel.handItTo}
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="">{dict.ownershipPanel.choose}</option>
            {candidates.map((person) => (
              <option key={person.userId} value={person.userId}>
                {person.displayName} — {roleLabel(dict, person.roleTemplate)}
              </option>
            ))}
          </Select>

          {error ? <FormError>{error}</FormError> : null}

          <p className={styles.hint}>
            {format(dict.ownershipPanel.hint, {
              organization: organizationName,
            })}
          </p>

          {chosen ? (
            <div className={styles.rowActions}>
              <ConfirmAction
                label={dict.ownershipPanel.transfer}
                question={format(dict.ownershipPanel.question, {
                  person: chosen.displayName,
                  organization: organizationName,
                })}
                confirmLabel={dict.ownershipPanel.confirm}
                describedSubject={format(dict.ownershipPanel.subject, {
                  organization: organizationName,
                  person: chosen.displayName,
                })}
                loading={working}
                size="md"
                onConfirm={() => void confirm()}
              />
            </div>
          ) : null}
        </div>
      )}
    </Card>
  );
}
