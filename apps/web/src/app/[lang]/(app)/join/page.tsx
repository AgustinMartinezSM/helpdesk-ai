'use client';

import { useState, type FormEvent } from 'react';
import { format, formatParts } from '../../../../lib/dictionaries';
import { useDictionary } from '../../../../components/dictionary-context';
import { useAuth } from '../../../../components/auth-context';
import { Button, ButtonLink } from '../../../../components/ui/button';
import { Card } from '../../../../components/ui/card';
import { EmptyState } from '../../../../components/ui/empty-state';
import { FormError, Input } from '../../../../components/ui/field';
import {
  CheckIcon,
  LockIcon,
  UsersIcon,
} from '../../../../components/ui/icons';
import {
  acceptInvitation,
  previewInvitation,
  roleLabel,
  type InvitationPreview,
} from '../../../../lib/people';
import styles from './page.module.css';

export default function JoinPage() {
  const dict = useDictionary();
  const { status, session, refresh } = useAuth();
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [joined, setJoined] = useState<{
    organizationName: string;
    roleTemplate: string;
    membershipCreated: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function check(event: FormEvent) {
    event.preventDefault();
    if (submitting || !session) {
      return;
    }
    if (!code.trim()) {
      setError(dict.join.codeRequired);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      // Read before spending. Accepting is irreversible and, without this,
      // the person would learn which organization they joined only after
      // joining it.
      setPreview(await previewInvitation(session.accessToken, code.trim()));
    } catch (previewError) {
      setError(
        previewError instanceof Error && previewError.message
          ? previewError.message
          : dict.join.readFailed,
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function confirm() {
    if (submitting || !session || !preview) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const accepted = await acceptInvitation(session.accessToken, code.trim());
      setJoined({
        organizationName: preview.organizationName,
        roleTemplate: accepted.roleTemplate,
        membershipCreated: accepted.membershipCreated,
      });
      setCode('');
      setPreview(null);
      // Accepting does not re-mint the caller's token: it still carries no
      // organization until the session is refreshed. Without this the person
      // would join and then appear to belong nowhere.
      await refresh();
    } catch (acceptError) {
      setError(
        acceptError instanceof Error && acceptError.message
          ? acceptError.message
          : dict.join.useFailed,
      );
      // The invitation may have been spent or revoked between the preview
      // and now — a successful preview was never a promise.
      setPreview(null);
    } finally {
      setSubmitting(false);
    }
  }

  if (status === 'loading') {
    return <div role="status" aria-label={dict.join.loading} />;
  }

  if (status === 'anonymous' || !session) {
    return (
      <EmptyState
        icon={<LockIcon size={22} />}
        title={dict.join.signedOutTitle}
        hint={dict.join.signedOutBody}
        action={
          <div className={styles.authActions}>
            <ButtonLink href="/register?next=join">
              {dict.join.createAccount}
            </ButtonLink>
            <ButtonLink href="/login" variant="secondary">
              {dict.join.signIn}
            </ButtonLink>
          </div>
        }
      />
    );
  }

  if (joined) {
    return (
      <EmptyState
        icon={<CheckIcon size={22} />}
        title={format(dict.join.joinedTitle, {
          organization: joined.organizationName,
        })}
        hint={
          joined.membershipCreated
            ? format(dict.join.joinedAs, {
                role: roleLabel(dict, joined.roleTemplate),
              })
            : format(dict.join.alreadyBelonged, {
                organization: joined.organizationName,
              })
        }
        action={
          <ButtonLink href="/tickets">{dict.join.goToRequests}</ButtonLink>
        }
      />
    );
  }

  return (
    <div className={styles.wrap}>
      <Card className={styles.card}>
        <h1 className={styles.title}>{dict.join.title}</h1>
        <p className={styles.subtitle}>{dict.join.subtitle}</p>

        {preview ? (
          <div
            className={styles.preview}
            role="group"
            aria-label={dict.join.previewLabel}
          >
            <UsersIcon size={20} />
            {/*
              One translatable sentence, painted in pieces — not three strings
              concatenated, which would fix the word order in English and
              Spanish reorders.
            */}
            <p className={styles.previewText}>
              {formatParts(dict.join.invitedYou).map((piece, index) =>
                'text' in piece ? (
                  <span key={index}>{piece.text}</span>
                ) : (
                  <strong key={index}>
                    {piece.slot === 'organization'
                      ? preview.organizationName
                      : roleLabel(dict, preview.roleTemplate)}
                  </strong>
                ),
              )}
            </p>
            {error ? <FormError>{error}</FormError> : null}
            <div className={styles.previewActions}>
              <Button
                type="button"
                loading={submitting}
                onClick={() => void confirm()}
              >
                {format(dict.join.confirm, {
                  organization: preview.organizationName,
                })}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setPreview(null);
                  setError(null);
                }}
              >
                {dict.join.cancel}
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(event) => void check(event)}
            aria-label={dict.join.formLabel}
            className={styles.form}
          >
            <Input
              id="invitation-code"
              label={dict.join.code}
              value={code}
              autoComplete="off"
              spellCheck={false}
              onChange={(event) => setCode(event.target.value)}
            />
            {error ? <FormError>{error}</FormError> : null}
            <Button type="submit" loading={submitting}>
              {dict.join.continue}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}
