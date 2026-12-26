import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { Landing } from '../src/components/public/landing';
import { RequestStory } from '../src/components/public/request-story';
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
    const links = screen.getAllByRole('link', {
      name: getPublicDictionary(locale).signIn,
    });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/es/login',
      '/es/login',
    ]);
  });

  it('tells the whole story in text, before any scrolling', () => {
    render(<Landing locale={locale} />);
    for (const { title, text } of copy.story.steps) {
      expect(
        screen.getByRole('heading', { level: 2, name: title }),
      ).toBeTruthy();
      expect(screen.getByText(text)).toBeTruthy();
    }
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

describe('The story on the landing page', () => {
  const { story } = getPublicDictionary('es').landing;
  let reach: (step: number) => void;

  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });
    const observed: Element[] = [];
    window.IntersectionObserver = jest.fn(() => ({
      observe: (step: Element) => observed.push(step),
      disconnect: jest.fn(),
    })) as never;
    reach = (step) => {
      const [notify] = jest.mocked(window.IntersectionObserver).mock.calls[0];
      act(() =>
        notify(
          [{ isIntersecting: true, target: observed[step] }] as never,
          {} as never,
        ),
      );
    };
  });

  it('adds a fact per step and seals the request only at the end', () => {
    const { container } = render(<RequestStory copy={story} />);
    const hidden = () => container.querySelectorAll('[data-hidden]').length;

    expect(hidden()).toBe(3);
    expect(screen.getByText(story.steps[0].state)).toBeTruthy();

    reach(2);
    expect(hidden()).toBe(1);
    expect(container.querySelector('[data-done]')).toBeNull();

    reach(4);
    expect(hidden()).toBe(0);
    expect(container.querySelector('[data-done]')).toBeTruthy();
    expect(screen.getByText(story.steps[4].state)).toBeTruthy();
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
