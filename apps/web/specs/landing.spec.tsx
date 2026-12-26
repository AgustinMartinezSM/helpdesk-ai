import React from 'react';
import { render, screen } from '@testing-library/react';
import { Landing } from '../src/components/public/landing';
import { getPublicDictionary } from '../src/lib/dictionaries/public';
import { LOCALE_SEGMENTS } from '../src/lib/locale';

jest.mock('next/navigation', () => ({ usePathname: () => '/es' }));

describe.each(LOCALE_SEGMENTS)('Landing page in %s', (locale) => {
  const copy = getPublicDictionary(locale).landing;

  it('has one main heading and never skips a level', () => {
    const { container } = render(<Landing locale={locale} />);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      copy.title,
    );
    const levels = [...container.querySelectorAll('h1, h2, h3')].map((node) =>
      Number(node.tagName[1]),
    );
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    levels.slice(1).forEach((level, index) => {
      expect(level - levels[index]).toBeLessThanOrEqual(1);
    });
  });

  it('offers the sign-in, not the demo, when the build is not a demo', () => {
    render(<Landing locale={locale} />);

    expect(screen.queryByText(copy.demoNote)).toBeNull();
    expect(
      screen
        .getByRole('link', { name: getPublicDictionary(locale).signIn })
        .getAttribute('href'),
    ).toBe('/es/login');
  });

  it('says where the AI answers come from', () => {
    render(<Landing locale={locale} />);
    expect(screen.getByText(copy.helpiDemo)).toBeTruthy();
  });

  it('links to the public repository', () => {
    render(<Landing locale={locale} />);
    expect(
      screen.getByRole('link', { name: copy.code }).getAttribute('href'),
    ).toBe('https://github.com/AgustinMartinezSM/helpdesk-ai');
  });
});

describe('Public copy', () => {
  it('fills every Spanish text and keeps both languages the same shape', () => {
    const shape = (value: unknown): unknown =>
      value && typeof value === 'object'
        ? Object.fromEntries(
            Object.entries(value).map(([key, inner]) => [key, shape(inner)]),
          )
        : typeof value;
    const [es, en] = LOCALE_SEGMENTS.map(getPublicDictionary);

    expect(shape(en)).toEqual(shape(es));
    expect(JSON.stringify(es)).not.toContain('""');
  });
});
