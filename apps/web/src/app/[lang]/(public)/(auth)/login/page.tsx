'use client';

import { ApiError, describeError } from '../../../../../lib/api-error';
import { useRouter } from 'next/navigation';
import { useDictionary } from '../../../../../components/dictionary-context';
import { can, PERMISSIONS } from '../../../../../lib/permissions';
import { withLocale } from '../../../../../lib/locale';
import { useLocale } from '../../../../../components/locale-link';
import { useState, type FormEvent } from 'react';
import { useAuth } from '../../../../../components/auth-context';
import { Button } from '../../../../../components/ui/button';
import { Card } from '../../../../../components/ui/card';
import { FormError, Input } from '../../../../../components/ui/field';
import styles from './page.module.css';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const locale = useLocale();
  const dict = useDictionary();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [sharedWorkstation, setSharedWorkstation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // The submit button is aria-disabled while loading (still focusable),
    // so implicit form submission must be guarded against re-entry.
    if (submitting) {
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const session = await login(email, password, sharedWorkstation);
      // Straight to the work. Somebody without an organization has no tickets
      // to see, and the account page is what tells them how to get one.
      const work = can(session, PERMISSIONS.TICKETS_ASSIGN_SELF)
        ? '/today'
        : '/tickets';
      router.push(
        withLocale(session.organizationId ? work : '/account', locale),
      );
    } catch (loginError) {
      setError(
        loginError instanceof ApiError && loginError.status === 401
          ? dict.login.wrongCredentials
          : describeError(dict, loginError, dict.login.failed),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.wrap}>
      <Card className={styles.card}>
        <h1 className={styles.title}>{dict.login.title}</h1>
        <p className={styles.subtitle}>{dict.login.subtitle}</p>
        <form
          onSubmit={handleSubmit}
          aria-label={dict.login.formLabel}
          className={styles.form}
        >
          <Input
            id="email"
            label={dict.login.email}
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input
            id="password"
            label={dict.login.password}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {/* The flag only ever shortens the session server-side, so a
              plain checkbox is enough ceremony (ADR 0016). */}
          <label className={styles.sharedRow}>
            <input
              type="checkbox"
              checked={sharedWorkstation}
              onChange={(event) => setSharedWorkstation(event.target.checked)}
            />
            <span>{dict.login.sharedWorkstation}</span>
          </label>

          {error ? <FormError>{error}</FormError> : null}

          <Button type="submit" loading={submitting} className={styles.submit}>
            {dict.login.submit}
          </Button>
        </form>
      </Card>
    </div>
  );
}
