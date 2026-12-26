import { DEMO } from '../../lib/demo/config';
import { getPublicDictionary } from '../../lib/dictionaries/public';
import type { LocaleSegment } from '../../lib/locale';
import { siteConfig } from '../../lib/site-config';
import { HelpiFace } from '../brand/helpi-face';
import { DemoRoles } from '../demo/demo-roles';
import { LocaleLink } from '../locale-link';
import { ButtonLink } from '../ui/button';
import { RequestRoute } from '../ui/request-route';
import styles from './landing.module.css';

export function Landing({ locale }: { locale: LocaleSegment }) {
  const publicCopy = getPublicDictionary(locale);
  const copy = publicCopy.landing;

  return (
    <>
      <section className={styles.hero} data-surface="brand">
        <div className={styles.inner}>
          <h1 className={styles.title}>{copy.title}</h1>
          <p className={styles.lead}>{copy.lead}</p>

          {DEMO ? (
            <div id="demo" className={styles.enter}>
              <h2 className={styles.enterTitle}>{copy.demoTitle}</h2>
              <DemoRoles />
              <p className={styles.note}>{copy.demoNote}</p>
            </div>
          ) : (
            <div className={styles.enter}>
              <ButtonLink href="/login" className={styles.signIn}>
                {publicCopy.signIn}
              </ButtonLink>
              <p className={styles.note}>{copy.localNote}</p>
            </div>
          )}

          <figure className={styles.example} aria-label={copy.exampleLabel}>
            <p className={styles.exampleTitle}>{copy.exampleTitle}</p>
            <p className={styles.examplePlace}>{copy.examplePlace}</p>
            <RequestRoute status="in_progress" size="lg" />
            <ol className={styles.steps}>
              {copy.exampleSteps.map(({ who, when }) => (
                <li key={who}>
                  {who}
                  <strong>{when}</strong>
                </li>
              ))}
            </ol>
          </figure>
        </div>
      </section>

      <section className={styles.reasons}>
        <div className={styles.inner}>
          {copy.reasons.map(({ title, text }) => (
            <div key={title}>
              <h2 className={styles.reasonTitle}>{title}</h2>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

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
    </>
  );
}
