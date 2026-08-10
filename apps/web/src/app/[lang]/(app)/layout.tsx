import { notFound } from 'next/navigation';
import { DictionaryProvider } from '../../../components/dictionary-context';
import { getProductDictionary } from '../../../lib/dictionaries';
import { isLocaleSegment } from '../../../lib/locale';
import { AppChrome } from './app-chrome';

/**
 * A SERVER component whose only job is to load the language and hand it down
 * (Sprint 10.9). The shell it used to be is `AppChrome`, unchanged.
 *
 * The split exists because the dictionary has to be chosen where `params` is
 * available — which is the server — while the eight screens that render it are
 * client components. Loading it in the ROOT layout instead would have worked
 * and would have put the product's copy into the marketing pages' payload too,
 * since the root layout wraps both segments. Here it rides only with the
 * authenticated app, which is the only place that reads it.
 */
export default async function AppLayout({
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
      <AppChrome>{children}</AppChrome>
    </DictionaryProvider>
  );
}
