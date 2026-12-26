import { LocaleLink } from '../locale-link';
import { DEMO } from '../../lib/demo/config';
import { getPublicDictionary } from '../../lib/dictionaries/public';
import type { LocaleSegment } from '../../lib/locale';
import { siteConfig } from '../../lib/site-config';
import { Mark } from '../brand/mark';
import { HelpiRestore } from '../helpi';
import styles from './public-footer.module.css';

/**
 * Server component. External links render only when configured — the
 * footer must never contain a dead link.
 */
export function PublicFooter({ locale }: { locale: LocaleSegment }) {
  const copy = getPublicDictionary(locale);
  const externalLinks = [
    siteConfig.githubUrl
      ? { href: siteConfig.githubUrl, label: 'GitHub' }
      : null,
    siteConfig.linkedinUrl
      ? { href: siteConfig.linkedinUrl, label: 'LinkedIn' }
      : null,
    siteConfig.contactEmail
      ? { href: `mailto:${siteConfig.contactEmail}`, label: copy.footer.email }
      : null,
  ].filter((link): link is { href: string; label: string } => link !== null);

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.brandColumn}>
            <p className={styles.wordmark}>
              <Mark size={24} />
              <span className={styles.wordmarkText}>
                HelpDesk <span>AI</span>
              </span>
            </p>
            <p className={styles.tagline}>{copy.footer.tagline}</p>
            <p className={styles.status}>{copy.footer.status}</p>
          </div>

          <nav className={styles.column} aria-label={copy.footer.product}>
            <p className={styles.columnTitle}>{copy.footer.product}</p>
            {['/', '/how-it-works', '/features'].map((href) => (
              <LocaleLink key={href} href={href} className={styles.link}>
                {copy.nav[href]}
              </LocaleLink>
            ))}
            <LocaleLink href="/login" className={styles.link}>
              {DEMO ? copy.tryDemo : copy.signIn}
            </LocaleLink>
          </nav>

          <nav className={styles.column} aria-label={copy.footer.trust}>
            <p className={styles.columnTitle}>{copy.footer.trust}</p>
            {['/security', '/engineering', '/about', '/contact'].map((href) => (
              <LocaleLink key={href} href={href} className={styles.link}>
                {copy.nav[href]}
              </LocaleLink>
            ))}
            {/* Only renders once Helpi has been dismissed. */}
            <HelpiRestore />
          </nav>

          {externalLinks.length > 0 ? (
            <nav className={styles.column} aria-label={copy.footer.elsewhere}>
              <p className={styles.columnTitle}>{copy.footer.elsewhere}</p>
              {externalLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={styles.link}
                  rel="noreferrer"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          ) : null}
        </div>

        <div className={styles.bottomBar}>
          <p>{copy.footer.attribution}</p>
          <p className={styles.bottomNote}>
            {DEMO ? copy.footer.demoNote : copy.footer.localNote}
          </p>
        </div>
      </div>
    </footer>
  );
}
