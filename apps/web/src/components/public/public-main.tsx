'use client';

import type { ReactNode } from 'react';
import { getPublicDictionary } from '../../lib/dictionaries/public';
import { useBarePathname, useLocale } from '../locale-link';
import { Helpi } from '../helpi';
import styles from './public-main.module.css';

/** The public pages that exist in both languages. */
const TRANSLATED = ['/', '/login', '/register'];

/**
 * The rest of the public pages are written in English. In the Spanish site
 * each one says so first, and is marked up as English for screen readers.
 */
export function PublicMain({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const pathname = useBarePathname();
  if (locale === 'en' || TRANSLATED.includes(pathname)) {
    return children;
  }
  return (
    <>
      <p className={styles.notice}>{getPublicDictionary(locale).inEnglish}</p>
      <div lang="en">{children}</div>
    </>
  );
}

/** The guide, everywhere but the landing page, which already introduces it. */
export function PublicHelpi() {
  return useBarePathname() === '/' ? null : <Helpi />;
}
