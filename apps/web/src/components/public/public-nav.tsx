'use client';

import { LocaleLink } from '../locale-link';
import { Mark } from '../brand/mark';
import { useBarePathname, useLocale } from '../locale-link';
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { DEMO } from '../../lib/demo/config';
import { getPublicDictionary } from '../../lib/dictionaries/public';
import { withLocale } from '../../lib/locale';
import { PUBLIC_ROUTES } from '../../lib/site-config';
import { useAuth } from '../auth-context';
import { ThemeToggle } from '../theme-toggle';
import { ButtonLink } from '../ui/button';
import { MenuIcon, XIcon } from '../ui/icons';
import styles from './public-nav.module.css';

const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled])';

/**
 * Focusables that are actually reachable: anything inside an `inert`
 * subtree is skipped. The desktop row is marked inert while the mobile
 * panel is open, which keeps this check layout-independent (and therefore
 * testable) instead of relying on `offsetParent`.
 */
function reachableFocusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter(
    (element) => element.closest('[inert]') === null,
  );
}

/** Session-aware call-to-action cluster, shared by desktop and mobile. */
function NavActions({ mobile = false }: { mobile?: boolean }) {
  const { status } = useAuth();
  const copy = getPublicDictionary(useLocale());

  if (status === 'authenticated') {
    return (
      <ButtonLink href="/tickets" size={mobile ? 'md' : 'sm'}>
        {copy.openApp}
      </ButtonLink>
    );
  }

  // One way in, not two buttons pointing at the same route.
  return (
    <ButtonLink href="/login" size={mobile ? 'md' : 'sm'}>
      {DEMO ? copy.tryDemo : copy.signIn}
    </ButtonLink>
  );
}

export function PublicNav() {
  const pathname = useBarePathname();
  const locale = useLocale();
  const copy = getPublicDictionary(locale);
  const otherLocale = locale === 'es' ? 'en' : 'es';
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the panel whenever the route changes (a menu link was used).
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // While open: move focus into the panel, lock body scroll, and make the
  // content behind the modal panel inert for assistive tech and pointers.
  useEffect(() => {
    if (!open) {
      return;
    }
    panelRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Floating siblings (Helpi) hide off this flag so nothing overlaps the
    // navigation while it owns the screen.
    document.documentElement.dataset.menuOpen = 'true';
    const behind = [
      document.getElementById('main-content'),
      document.querySelector('footer'),
    ].filter((element): element is HTMLElement => element !== null);
    for (const element of behind) {
      element.inert = true;
    }
    return () => {
      document.body.style.overflow = previousOverflow;
      delete document.documentElement.dataset.menuOpen;
      for (const element of behind) {
        element.inert = false;
      }
    };
  }, [open]);

  function closeAndRefocus() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  /**
   * Keyboard behavior for the open overlay: Escape dismisses, Tab cycles
   * through the visible focusables of the header + panel (the overlay
   * covers everything else, so focus must not escape behind it).
   */
  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!open) {
      return;
    }
    if (event.key === 'Escape') {
      event.stopPropagation();
      closeAndRefocus();
      return;
    }
    if (event.key !== 'Tab' || !rootRef.current) {
      return;
    }
    const focusables = reachableFocusables(rootRef.current);
    if (focusables.length === 0) {
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    // The panel is a sibling of <header>, so nothing the header does to its
    // own box can become the frame of a position: fixed panel.
    <div ref={rootRef} onKeyDown={handleKeyDown}>
      <header className={styles.header} data-surface="brand">
        <div className={styles.inner}>
          <LocaleLink href="/" className={styles.wordmark}>
            <Mark size={26} />
            <span className={styles.wordmarkText}>
              HelpDesk&nbsp;<span>AI</span>
            </span>
          </LocaleLink>

          {/* Hidden by CSS below the desktop breakpoint; marked inert while
              the panel is open so it never joins the focus cycle. */}
          <nav
            className={styles.desktopNav}
            aria-label={copy.mainNav}
            inert={open}
          >
            {PUBLIC_ROUTES.map((href) => (
              <LocaleLink
                key={href}
                href={href}
                className={
                  pathname === href
                    ? `${styles.navLink} ${styles.navLinkActive}`
                    : styles.navLink
                }
                aria-current={pathname === href ? 'page' : undefined}
              >
                {copy.nav[href]}
              </LocaleLink>
            ))}
          </nav>

          <div className={styles.actions}>
            {/* A plain link: changing language swaps the whole document. */}
            <a
              href={withLocale(pathname, otherLocale)}
              hrefLang={otherLocale}
              lang={otherLocale}
              className={styles.language}
            >
              {copy.otherLanguage}
            </a>
            <ThemeToggle />
            <div className={styles.desktopActions} inert={open}>
              <NavActions />
            </div>
            <button
              ref={toggleRef}
              type="button"
              className={styles.menuToggle}
              aria-expanded={open}
              aria-controls="public-mobile-menu"
              aria-label={open ? copy.closeMenu : copy.openMenu}
              onClick={() => (open ? closeAndRefocus() : setOpen(true))}
            >
              {open ? <XIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>
      </header>

      {open ? (
        <div
          id="public-mobile-menu"
          ref={panelRef}
          className={styles.mobilePanel}
          // It behaves as a modal (focus trap + scroll lock), so it must
          // announce itself as one.
          role="dialog"
          aria-modal="true"
          aria-label={copy.menu}
        >
          <nav className={styles.mobileNav} aria-label={copy.menu}>
            {PUBLIC_ROUTES.map((href) => (
              <LocaleLink
                key={href}
                href={href}
                className={
                  pathname === href
                    ? `${styles.mobileLink} ${styles.mobileLinkActive}`
                    : styles.mobileLink
                }
                aria-current={pathname === href ? 'page' : undefined}
                // Same-route links do not trigger a navigation, so close
                // here too — and restore focus, exactly like Escape.
                onClick={closeAndRefocus}
              >
                {copy.nav[href]}
              </LocaleLink>
            ))}
          </nav>
          <div className={styles.mobileActions}>
            <NavActions mobile />
          </div>
        </div>
      ) : null}
    </div>
  );
}
