'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  DEMO_PASSWORD,
  DEMO_ROLES,
  type DemoRole,
} from '../../lib/demo/config';
import { withLocale } from '../../lib/locale';
import { useAuth } from '../auth-context';
import { useLocale } from '../locale-link';
import { DEMO_COPY } from './demo-copy';
import styles from './demo-roles.module.css';

/** Signs in as one of the example people and opens their first screen. */
export function useDemoRole() {
  const { login } = useAuth();
  const router = useRouter();
  const locale = useLocale();

  return async (role: DemoRole) => {
    const { email, start } =
      DEMO_ROLES.find(({ key }) => key === role) ?? DEMO_ROLES[0];
    try {
      await login(email, DEMO_PASSWORD);
    } catch {
      // The visitor suspended this person while playing the owner.
      const { resetDemo } = await import('../../lib/demo/backend');
      resetDemo();
      await login(email, DEMO_PASSWORD);
    }
    router.push(withLocale(start, locale));
  };
}

/** Three ways in, one per person. */
export function DemoRoles() {
  const enter = useDemoRole();
  const copy = DEMO_COPY[useLocale()];
  const [entering, setEntering] = useState<DemoRole | null>(null);

  return (
    <div className={styles.roles}>
      {DEMO_ROLES.map(({ key }) => (
        <button
          key={key}
          type="button"
          className={styles.role}
          aria-busy={entering === key || undefined}
          onClick={() => {
            if (entering) return;
            setEntering(key);
            enter(key).catch(() => setEntering(null));
          }}
        >
          <strong>{copy.roles[key].name}</strong>
          <span>{copy.roles[key].does}</span>
        </button>
      ))}
    </div>
  );
}
