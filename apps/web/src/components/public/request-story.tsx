'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { PublicDictionary } from '../../lib/dictionaries/public';
import styles from './request-story.module.css';

/** How far the dot has travelled at each step. */
const TRAVELLED = [0, 0.04, 0.45, 0.75, 1];

/**
 * A scribbled note becomes a request while the reader scrolls: each step adds
 * one fact to the paper and moves the dot along the line.
 *
 * The paper is decorative. The steps tell the same story in text, and they are
 * all readable without scrolling or scripts.
 */
export function RequestStory({
  copy,
}: {
  copy: PublicDictionary['landing']['story'];
}) {
  const [current, setCurrent] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!list.current || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const steps = [...list.current.children];
    const narrow = window.matchMedia('(max-width: 760px)');
    let observer: IntersectionObserver;

    // A step counts once it crosses a thin line across the screen. On a phone
    // the line sits lower, because the paper covers the top.
    const watch = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          for (const { isIntersecting, target } of entries) {
            if (isIntersecting) {
              setCurrent(steps.indexOf(target));
            }
          }
        },
        {
          rootMargin: narrow.matches
            ? '-60% 0px -39% 0px'
            : '-50% 0px -49% 0px',
        },
      );
      steps.forEach((step) => observer.observe(step));
    };

    watch();
    narrow.addEventListener('change', watch);
    return () => {
      observer.disconnect();
      narrow.removeEventListener('change', watch);
    };
  }, []);

  const { state, time } = copy.steps[current];

  return (
    <section className={styles.story} aria-label={copy.label}>
      <div className={styles.inner}>
        <div className={styles.stage} aria-hidden="true">
          <div
            className={styles.paper}
            data-loose={current === 0 || undefined}
            data-done={current === copy.steps.length - 1 || undefined}
            style={{ '--at': TRAVELLED[current] } as CSSProperties}
          >
            <span className={styles.tape} />
            <div className={styles.heading}>
              <p className={styles.note}>{copy.note}</p>
              <p className={styles.title}>{copy.title}</p>
            </div>
            {copy.facts.map(({ name, value }, index) => (
              <p
                key={name}
                className={styles.fact}
                data-hidden={current <= index || undefined}
              >
                <span>{name}</span>
                <strong>{value}</strong>
              </p>
            ))}
            <div className={styles.route}>
              <span className={styles.line} />
              <span className={styles.travelled} />
              <span className={styles.stop} />
              <span className={styles.dot} />
            </div>
            <p className={styles.state}>
              {state}
              <strong>{time}</strong>
            </p>
            <span className={styles.seal}>{copy.done}</span>
          </div>
        </div>

        <ol className={styles.steps} ref={list}>
          {copy.steps.map(({ title, text }, index) => (
            <li key={title} data-current={index === current || undefined}>
              <h2>{title}</h2>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
