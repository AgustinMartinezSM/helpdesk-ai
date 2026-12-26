import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Landing } from '../../../components/public/landing';
import { getPublicDictionary } from '../../../lib/dictionaries/public';
import { isLocaleSegment } from '../../../lib/locale';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocaleSegment(lang)) {
    return {};
  }
  const { landing } = getPublicDictionary(lang);
  return { title: { absolute: landing.metaTitle }, description: landing.lead };
}

export default async function LandingPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocaleSegment(lang)) {
    notFound();
  }
  return <Landing locale={lang} />;
}
