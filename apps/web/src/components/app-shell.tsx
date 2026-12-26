'use client';

import { LocaleLink, useBarePathname } from './locale-link';
import { DEMO } from '../lib/demo/config';
import { DemoBar } from './demo/demo-bar';
import { Mark } from './brand/mark';
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { useAuth } from './auth-context';
import { useDictionary } from './dictionary-context';
import { OrganizationSwitcher } from './organization-switcher';
import { can, PERMISSIONS } from '../lib/permissions';
import { ThemeToggle } from './theme-toggle';
import { ButtonLink } from './ui/button';
import { LogOutIcon, UserIcon } from './ui/icons';
import { Skeleton } from './ui/skeleton';
import styles from './app-shell.module.css';

function SessionArea() {
  const dict = useDictionary();
  const { status, session, logout } = useAuth();
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      const menu = menuRef.current;
      if (menu?.open && !menu.contains(event.target as Node)) {
        menu.open = false;
      }
    }
    document.addEventListener('click', closeOnOutsideClick);
    return () => document.removeEventListener('click', closeOnOutsideClick);
  }, []);

  if (status === 'loading') {
    return <Skeleton width="2.125rem" height="2.125rem" />;
  }

  if (status === 'anonymous' || !session) {
    return (
      <ButtonLink href="/login" variant="secondary" size="sm">
        {dict.shell.signIn}
      </ButtonLink>
    );
  }

  const closeMenu = () => {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  };

  // <details> has no built-in Escape dismissal (only <dialog> does).
  const closeOnEscape = (event: KeyboardEvent<HTMLDetailsElement>) => {
    if (event.key === 'Escape' && menuRef.current?.open) {
      closeMenu();
      menuRef.current.querySelector('summary')?.focus();
    }
  };

  return (
    <details ref={menuRef} className={styles.menu} onKeyDown={closeOnEscape}>
      <summary className={styles.avatar} aria-label={dict.shell.accountMenu}>
        {session.user.email.charAt(0).toUpperCase()}
      </summary>
      <div className={styles.dropdown}>
        <p className={styles.menuEmail}>{session.user.email}</p>
        <LocaleLink
          href="/account"
          className={styles.menuItem}
          onClick={closeMenu}
        >
          <UserIcon size={14} />
          {dict.shell.account}
        </LocaleLink>
        <button
          type="button"
          className={`${styles.menuItem} ${styles.signOut}`}
          onClick={() => {
            closeMenu();
            void logout();
          }}
        >
          <LogOutIcon size={14} />
          {dict.shell.signOut}
        </button>
      </div>
    </details>
  );
}

/**
 * Navigation entries, gated on what the session says the person may do.
 *
 * Hiding is not authorization (ADR 0015 rule 2): every destination refuses on
 * its own, and a link that appears for someone whose permissions changed in
 * the last few minutes leads to a page that explains itself rather than to
 * data they should not see.
 */
function AppNav() {
  const { status, session } = useAuth();
  const dict = useDictionary();
  const pathname = useBarePathname();
  // An array from the third entry on: two hardcoded links were fine, three
  // is the point where adding a fourth should not mean editing markup.
  const entries = [
    {
      href: '/today',
      label: dict.shell.today,
      visible: can(session, PERMISSIONS.TICKETS_ASSIGN_SELF),
    },
    { href: '/tickets', label: dict.shell.tickets, visible: true },
    {
      href: '/people',
      label: dict.shell.people,
      visible:
        can(session, PERMISSIONS.PEOPLE_READ) ||
        can(session, PERMISSIONS.PEOPLE_INVITE),
    },
    {
      href: '/organization',
      label: dict.shell.organization,
      // Two keys, because the screen has two sections and a service desk
      // manager runs the support teams without administering branches.
      visible:
        can(session, PERMISSIONS.BRANCHES_READ) ||
        can(session, PERMISSIONS.TEAMS_MANAGE),
    },
  ];

  return (
    <nav
      className={styles.nav}
      aria-label={dict.shell.mainNav}
      data-session={status}
    >
      {entries
        .filter((entry) => entry.visible)
        .map((entry) => (
          <LocaleLink
            key={entry.href}
            href={entry.href}
            className={styles.navLink}
            aria-current={pathname.startsWith(entry.href) ? 'page' : undefined}
          >
            {entry.label}
          </LocaleLink>
        ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const dict = useDictionary();
  return (
    <div className={styles.shell}>
      {/* The public layout has had both of these since 7.6; the authenticated
          shell had neither, and a second section is the moment to stop the
          two diverging. */}
      <a href="#main" className={styles.skipLink}>
        {dict.shell.skipToContent}
      </a>
      {DEMO ? <DemoBar /> : null}
      <header className={styles.header} data-surface="brand">
        <div className={styles.headerInner}>
          <LocaleLink href="/" className={styles.wordmark}>
            <Mark size={24} />
            <span className={styles.wordmarkText}>
              HelpDesk&nbsp;<span>AI</span>
            </span>
          </LocaleLink>
          <AppNav />
          <div className={styles.actions}>
            <OrganizationSwitcher />
            <ThemeToggle />
            <SessionArea />
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <footer className={styles.footer}>{dict.shell.tagline}</footer>
    </div>
  );
}
