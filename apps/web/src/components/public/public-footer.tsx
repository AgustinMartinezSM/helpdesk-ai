import { LocaleLink } from '../locale-link';
import { PUBLIC_NAV_LINKS, siteConfig } from '../../lib/site-config';
import { Mark } from '../brand/mark';
import { HelpiRestore } from '../helpi';
import styles from './public-footer.module.css';

/**
 * Server component. External links render only when configured — the
 * footer must never contain a dead link.
 */
export function PublicFooter() {
  const externalLinks = [
    siteConfig.githubUrl
      ? { href: siteConfig.githubUrl, label: 'GitHub' }
      : null,
    siteConfig.linkedinUrl
      ? { href: siteConfig.linkedinUrl, label: 'LinkedIn' }
      : null,
    siteConfig.contactEmail
      ? { href: `mailto:${siteConfig.contactEmail}`, label: 'Email' }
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
            <p className={styles.tagline}>
              Help desk for internal requests. Every request gets a place, an
              owner and an ending.
            </p>
            <p className={styles.status}>
              Portfolio project · in active development
            </p>
          </div>

          <nav className={styles.column} aria-label="Product">
            <p className={styles.columnTitle}>Product</p>
            {PUBLIC_NAV_LINKS.filter((link) =>
              ['/', '/how-it-works', '/features'].includes(link.href),
            ).map((link) => (
              <LocaleLink
                key={link.href}
                href={link.href}
                className={styles.link}
              >
                {link.label}
              </LocaleLink>
            ))}
            <LocaleLink href="/login" className={styles.link}>
              Sign in
            </LocaleLink>
          </nav>

          <nav className={styles.column} aria-label="Trust">
            <p className={styles.columnTitle}>Trust</p>
            <LocaleLink href="/security" className={styles.link}>
              Security
            </LocaleLink>
            <LocaleLink href="/engineering" className={styles.link}>
              Engineering
            </LocaleLink>
            <LocaleLink href="/about" className={styles.link}>
              About
            </LocaleLink>
            <LocaleLink href="/contact" className={styles.link}>
              Contact
            </LocaleLink>
            {/* Only renders once Helpi has been dismissed. */}
            <HelpiRestore />
          </nav>

          {externalLinks.length > 0 ? (
            <nav className={styles.column} aria-label="Elsewhere">
              <p className={styles.columnTitle}>Elsewhere</p>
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
          <p>{siteConfig.attribution}</p>
          <p className={styles.bottomNote}>
            Runs locally from the repository — nothing is hosted yet.
          </p>
        </div>
      </div>
    </footer>
  );
}
