'use client';

import { useLocale } from '../locale-link';
import { DEMO_COPY } from './demo-copy';
import styles from './demo-gate.module.css';
import { DemoRoles } from './demo-roles';

/** What the sign-in and sign-up pages become when there are no accounts. */
export function DemoGate() {
  const copy = DEMO_COPY[useLocale()];
  return (
    <div className={styles.gate}>
      <h1 className={styles.title}>{copy.chooseTitle}</h1>
      <p>{copy.chooseBody}</p>
      <DemoRoles />
    </div>
  );
}
