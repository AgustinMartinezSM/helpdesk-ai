import { notFound } from 'next/navigation';
import { PublicFooter } from '../../../components/public/public-footer';
import { PublicNav } from '../../../components/public/public-nav';
import {
  PublicHelpi,
  PublicMain,
} from '../../../components/public/public-main';
import { getPublicDictionary } from '../../../lib/dictionaries/public';
import { isLocaleSegment } from '../../../lib/locale';
import styles from './layout.module.css';

/**
 * Public product surface: marketing/portfolio pages plus the login entry
 * point. Content pages are Server Components; interactivity lives in
 * small client islands (nav, theme toggle, contact form).
 */
export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocaleSegment(lang)) {
    notFound();
  }

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        {getPublicDictionary(lang).skipToContent}
      </a>
      <PublicNav />
      {/* tabIndex -1 so the skip link actually moves focus, not just scroll. */}
      <main id="main-content" tabIndex={-1} className={styles.main}>
        <PublicMain>{children}</PublicMain>
      </main>
      <PublicFooter locale={lang} />
      {/* Last, so it is also last in the tab order: it is supplementary. */}
      <PublicHelpi />
    </div>
  );
}
