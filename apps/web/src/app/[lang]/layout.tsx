import '../global.css';
import type { Metadata } from 'next';
import { Inter, Sofia_Sans_Extra_Condensed } from 'next/font/google';
import { notFound } from 'next/navigation';
import { AuthProvider } from '../../components/auth-context';
import {
  LOCALE_SEGMENTS,
  isLocaleSegment,
  languageTagOf,
} from '../../lib/locale';
import { siteConfig } from '../../lib/site-config';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const title = Sofia_Sans_Extra_Condensed({
  subsets: ['latin'],
  weight: '800',
  display: 'swap',
  variable: '--font-title',
});

export const metadata: Metadata = {
  // Real deployments set NEXT_PUBLIC_SITE_URL; locally Next falls back
  // to localhost, which is fine for a not-yet-deployed portfolio build.
  ...(siteConfig.siteUrl ? { metadataBase: new URL(siteConfig.siteUrl) } : {}),
  // The descriptor slot of the tagline architecture (brand-strategy.md).
  // Four near-taglines used to compete here, in the landing title, the
  // footer and the app shell; this is the one that states the category.
  title: {
    default: 'HelpDesk AI — help desk for internal requests',
    template: '%s — HelpDesk AI',
  },
  // No capability status in here. It used to say AI was "on the roadmap",
  // which had been wrong for nine sprints and which no page could correct,
  // because metadata renders nothing from product-status.ts (ADR 0009).
  description:
    'Every request gets a place, an owner and an ending. HelpDesk AI turns support requests that arrive by message, by phone or in a hallway into requests with a branch, a team and a history — and the person who asked confirms when it is done. A portfolio project by Agustín Martínez.',
  applicationName: 'HelpDesk AI',
  authors: [{ name: 'Agustín Martínez' }],
  // No title/description here on purpose: Next would otherwise freeze this
  // pair into every page's social preview instead of inheriting each
  // route's own metadata.
  openGraph: {
    siteName: 'HelpDesk AI',
    type: 'website',
  },
};

/**
 * Resolves the theme before hydration so the first paint already has the
 * right `data-theme` — no light/dark flash. localStorage wins; the OS
 * preference is the fallback. The storage read gets its own try/catch:
 * where storage access itself throws (blocked cookies, sandboxed
 * webviews) the OS-preference fallback must still run.
 */
const themeInit = `(function(){var t=null;try{t=localStorage.getItem('theme')}catch(e){}if(t!=='light'&&t!=='dark'){try{t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){t='light'}}document.documentElement.dataset.theme=t})();`;

/**
 * Both languages, so every route is still statically generated after moving
 * under a dynamic segment. Without this the segment would make the whole
 * public site render per request, which is a real cost to pay by accident.
 */
export function generateStaticParams(): Array<{ lang: string }> {
  return LOCALE_SEGMENTS.map((lang) => ({ lang }));
}

/**
 * The root layout, now inside the locale segment — which the Next
 * documentation allows in as many words ("The root layout can also be nested
 * in the new folder").
 *
 * `lang` carries the LANGUAGE TAG, not the URL segment: `<html lang="es">`
 * would tell a screen reader Spanish without saying which, and it is the tag
 * that `Intl` needs to write a date the way Buenos Aires writes it.
 *
 * `notFound()` on an unknown segment is the documented guard, and it is what
 * makes `/fr/tickets` a 404 instead of a page rendered with a dictionary that
 * does not exist. The proxy never produces one, but a typed URL can.
 */
export default async function RootLayout({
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
    <html
      lang={languageTagOf(lang)}
      className={`${inter.variable} ${title.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
