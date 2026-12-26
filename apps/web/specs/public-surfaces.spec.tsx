import React from 'react';
import { render } from '@testing-library/react';
import FeaturesPage from '../src/app/[lang]/(public)/features/page';
import HowItWorksPage from '../src/app/[lang]/(public)/how-it-works/page';
import { Section } from '../src/components/public/section';

describe('Section tones', () => {
  it('exposes its tone so surfaces can be verified, not assumed', () => {
    const { container } = render(
      <Section tone="tinted" title="Tinted">
        <p>content</p>
      </Section>,
    );

    const section = container.querySelector('section');
    expect(section?.getAttribute('data-tone')).toBe('tinted');
  });

  it('defaults to the page surface when no tone is given', () => {
    const { container } = render(
      <Section title="Plain">
        <p>content</p>
      </Section>,
    );

    expect(container.querySelector('section')?.getAttribute('data-tone')).toBe(
      'default',
    );
  });
});

function tonesOf(container: HTMLElement): string[] {
  return [...container.querySelectorAll('section[data-tone]')].map(
    (section) => section.getAttribute('data-tone') as string,
  );
}

describe('Public pages alternate surfaces', () => {
  it('never places two identical tones back to back on features', () => {
    const { container } = render(<FeaturesPage />);

    const tones = tonesOf(container);
    // Without this guard the loop below is vacuous on an empty list.
    expect(tones.length).toBeGreaterThan(3);
    for (let i = 1; i < tones.length; i++) {
      expect(tones[i]).not.toBe(tones[i - 1]);
    }
  });

  it('never places two identical tones back to back on how it works', () => {
    const { container } = render(<HowItWorksPage />);

    const tones = tonesOf(container);
    // Without this guard the loop below is vacuous on an empty list.
    expect(tones.length).toBeGreaterThan(3);
    for (let i = 1; i < tones.length; i++) {
      expect(tones[i]).not.toBe(tones[i - 1]);
    }
  });
});
