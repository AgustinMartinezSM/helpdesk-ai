import { notFound } from 'next/navigation';
import { DemoGate } from '../../../../components/demo/demo-gate';
import { DictionaryProvider } from '../../../../components/dictionary-context';
import { DEMO } from '../../../../lib/demo/config';
import { getProductDictionary } from '../../../../lib/dictionaries';
import { isLocaleSegment } from '../../../../lib/locale';

/**
 * Signing in and registering are PRODUCT screens that happen to live on the
 * public side, so they need the product dictionary — and the marketing pages
 * beside them do not (Sprint 10.9).
 *
 * Hence a route group rather than putting the provider in `(public)/layout`:
 * a group changes no URL, and it keeps roughly two thousand words of product
 * copy out of the payload of seven pages that will never read a word of it.
 * Their own dictionary, in Sprint 10.10, is the server-only kind, because
 * they are server components and their strings should never reach a browser
 * at all.
 */
export default async function AuthLayout({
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
    <DictionaryProvider dictionary={getProductDictionary(lang)}>
      {DEMO ? <DemoGate /> : children}
    </DictionaryProvider>
  );
}
