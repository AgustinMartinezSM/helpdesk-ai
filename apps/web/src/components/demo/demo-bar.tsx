'use client';

import { useState } from 'react';
import { DEMO_ROLES, type DemoRole } from '../../lib/demo/config';
import { useAuth } from '../auth-context';
import { useLocale } from '../locale-link';
import { DEMO_COPY } from './demo-copy';
import { useDemoRole } from './demo-roles';
import styles from './demo-bar.module.css';

/**
 * Says the data is invented on every signed-in screen, and lets a visitor see
 * the same shop as somebody else.
 */
export function DemoBar() {
  const { session } = useAuth();
  const enter = useDemoRole();
  const copy = DEMO_COPY[useLocale()];
  const [note, setNote] = useState('');

  const current = DEMO_ROLES.find(({ email }) => email === session?.user.email);
  if (!current) {
    return null;
  }

  async function startOver(role: DemoRole) {
    const { resetDemo } = await import('../../lib/demo/backend');
    resetDemo();
    setNote(copy.resetDone);
    await enter(role);
  }

  return (
    <div className={styles.bar} data-surface="inverted">
      <div className={styles.inner}>
        <p className={styles.notice}>{note || copy.notice}</p>
        <p className="sr-only" role="status">
          {note}
        </p>
        <label className={styles.role}>
          <span>{copy.playing}</span>
          <select
            value={current.key}
            onChange={(event) => {
              setNote('');
              void enter(event.target.value as DemoRole);
            }}
          >
            {DEMO_ROLES.map(({ key }) => (
              <option key={key} value={key}>
                {copy.roles[key].short}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className={styles.reset}
          onClick={() => void startOver(current.key)}
        >
          {copy.reset}
        </button>
      </div>
    </div>
  );
}
