import { Gochi_Hand } from 'next/font/google';
import { DEMO } from '../../lib/demo/config';
import { getPublicDictionary } from '../../lib/dictionaries/public';
import type { LocaleSegment } from '../../lib/locale';
import { siteConfig } from '../../lib/site-config';
import { HelpiFace } from '../brand/helpi-face';
import { DemoRoles } from '../demo/demo-roles';
import { LocaleLink } from '../locale-link';
import { ButtonLink } from '../ui/button';
import { RequestStory } from './request-story';
import styles from './landing.module.css';

/** Only for what people scribble before there is a request. */
const pen = Gochi_Hand({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-pen',
});

export function Landing({ locale }: { locale: LocaleSegment }) {
  const publicCopy = getPublicDictionary(locale);
  const copy = publicCopy.landing;
  const signIn = (
    <ButtonLink href="/login" className={styles.signIn}>
      {publicCopy.signIn}
    </ButtonLink>
  );

  return (
    <div className={pen.variable}>
      <section className={styles.hero} data-surface="brand">
        <div className={styles.inner}>
          <div className={styles.opening}>
            <h1 className={styles.title}>{copy.title}</h1>
            <p className={styles.lead}>{copy.lead}</p>
          </div>

          <div id="demo" className={styles.enter}>
            {DEMO ? (
              <>
                <h2 className={styles.enterTitle}>{copy.demoTitle}</h2>
                <DemoRoles />
              </>
            ) : (
              signIn
            )}
            <p className={styles.note}>
              {DEMO ? copy.demoNote : copy.localNote}
            </p>
          </div>

          <div className={styles.slips} aria-hidden="true">
            {copy.slips.map(({ note, source }) => (
              <p key={note} className={styles.slip}>
                {note}
                <span>{source}</span>
              </p>
            ))}
          </div>
        </div>
      </section>

      <RequestStory copy={copy.story} />

      <section className={styles.helpi}>
        <div className={styles.inner}>
          <span className={styles.face}>
            <HelpiFace size={140} />
          </span>
          <div>
            <h2 className={styles.sectionTitle}>{copy.helpiTitle}</h2>
            <p>{copy.helpiText}</p>
            <p className={styles.note}>{copy.helpiDemo}</p>
          </div>
        </div>
      </section>

      <section className={styles.again} data-surface="brand">
        <div className={styles.inner}>
          <h2 className={styles.againTitle}>{copy.againTitle}</h2>
          {DEMO ? <DemoRoles /> : signIn}
        </div>
      </section>

      <section className={styles.built} data-surface="inverted">
        <div className={styles.inner}>
          <h2 className={styles.sectionTitle}>{copy.builtTitle}</h2>
          <p>{copy.builtText}</p>
          <div className={styles.links}>
            <a className={styles.code} href={siteConfig.codeUrl}>
              {copy.code}
            </a>
            <LocaleLink href="/engineering" className={styles.textLink}>
              {copy.engineering}
              {copy.engineeringNote ? ` (${copy.engineeringNote})` : null}
            </LocaleLink>
          </div>
        </div>
      </section>
    </div>
  );
}
