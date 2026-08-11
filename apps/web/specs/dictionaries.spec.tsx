import { enUS } from '../src/lib/dictionaries/en-US';
import { esAR } from '../src/lib/dictionaries/es-AR';
import { getProductDictionary } from '../src/lib/dictionaries';
import { LOCALE_SEGMENTS } from '../src/lib/locale';

type Flat = Record<string, string>;

function flatten(dictionary: object, prefix = ''): Flat {
  const out: Flat = {};
  for (const [key, value] of Object.entries(dictionary)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') {
      out[path] = value;
    } else if (value && typeof value === 'object') {
      Object.assign(out, flatten(value, path));
    }
  }
  return out;
}

const EN = flatten(enUS);
const ES = flatten(esAR);

/**
 * The machinery that keeps two languages in step (Sprint 10.9).
 *
 * `brand-strategy.md` said the product would stay English "until the
 * machinery exists to keep two languages in step". Most of that machinery is
 * the COMPILER: `esAR` is annotated `ProductDictionary`, which is derived from
 * `typeof enUS`, so a missing key fails the build and an invented key fails as
 * an excess property. This suite covers what types cannot — that the strings
 * are actually different, actually Spanish, and written in the one voice the
 * product already has.
 *
 * The corpus-property approach is Helpi's, from Sprint 10.1: assert what is
 * true of ALL the copy rather than enumerating it, so a new key is covered the
 * moment it is added instead of when somebody remembers to add a case.
 */
describe('the two product dictionaries stay in step', () => {
  it('covers exactly the same keys, in both directions', () => {
    // Redundant with the type annotation, and kept because the annotation is
    // one `as ProductDictionary` away from being silenced.
    expect(Object.keys(ES).sort()).toEqual(Object.keys(EN).sort());
  });

  it('has an entry for every locale the URL can carry', () => {
    for (const segment of LOCALE_SEGMENTS) {
      expect(getProductDictionary(segment)).toBeTruthy();
    }
  });

  it('leaves no value empty in either language', () => {
    for (const [key, value] of Object.entries({ ...EN, ...ES })) {
      expect(`${key}: ${value.trim()}`).not.toBe(`${key}: `);
    }
  });

  /**
   * Words that are genuinely the same in both languages. The list is the
   * point: every entry is a claim somebody has to defend, and a bare
   * allowlist would let an untranslated string hide in it.
   *
   * `Email` is the word Argentine workplaces use — Helpi already says "no lo
   * mandamos por mail" — so translating it "Correo electrónico" would be more
   * formal than the product's own voice, not more Spanish.
   */
  const SAME_IN_BOTH = [
    // The word Argentine workplaces use; "Correo electrónico" would be more
    // formal than the product's own voice, not more Spanish.
    'login.email',
    'register.email',
    // Spanish spells it the same way.
    'roleTemplate.auditor',
    // An example business name, and it was written in Spanish for the ENGLISH
    // interface too — the product's market is Argentina, and Sprint 10.4 chose
    // a placeholder that says so. Translating it would mean inventing an
    // English-sounding shop, which is the opposite of what it is there for.
    'organizationNew.namePlaceholder',
    // Pure structure: "{action} {task}", two slots and a space, with no word
    // of its own. It is in the dictionary at all so a language that needs a
    // different ORDER can have one, which is the only thing there is to
    // translate here.
    'ai.actionLabel',
  ];

  it('actually translates: no Spanish value is copied from the English', () => {
    // The failure this exists for is a key added to en-US and pasted into
    // es-AR unchanged, which the compiler is perfectly happy with.
    const identical = Object.keys(EN).filter(
      (key) => EN[key] === ES[key] && !SAME_IN_BOTH.includes(key),
    );
    expect(identical).toEqual([]);
  });

  it('keeps the shared-word list honest', () => {
    // An entry that is no longer identical is a stale exemption, and a stale
    // exemption is how the check above quietly stops covering a key.
    for (const key of SAME_IN_BOTH) {
      expect(`${key} is shared: ${EN[key] === ES[key]}`).toBe(
        `${key} is shared: true`,
      );
    }
  });

  it('keeps every placeholder that the English declares', () => {
    /**
     * A `{min}` dropped in translation renders as prose missing a number,
     * which reads like bad writing rather than a bug — and `format` leaves
     * unknown placeholders in place precisely so the other direction is loud.
     */
    for (const key of Object.keys(EN)) {
      const declared = (EN[key].match(/\{(\w+)\}/g) ?? []).sort();
      const translated = (ES[key].match(/\{(\w+)\}/g) ?? []).sort();
      expect(`${key}: ${translated.join(',')}`).toBe(
        `${key}: ${declared.join(',')}`,
      );
    }
  });

  it('writes its Spanish in voseo rather than tuteo', () => {
    const spanish = Object.values(ES).join(' ');
    // The imperative forms Helpi's own spec forbids, for the same reason: two
    // registers in one product read as two products.
    expect(spanish).not.toMatch(
      /\b(inicia|cierra|contacta|revisa|elige|ingresa)\b/i,
    );
    // And it really is Spanish, so the check above is not vacuous. No
    // trailing \b — an accented vowel is not a word character in JavaScript
    // regex, which cost Helpi's spec a debugging round in 10.1.
    expect(spanish).toMatch(/(iniciá|cerrá|elegí|ingresá|contá|pedido)/i);
  });

  it('says pedido, not ticket, because Helpi already chose that word', () => {
    /**
     * Helpi is the only es-AR copy the product has ever shipped, and it says
     * "pedido" for the everyday noun while using "ticket" only in the sentence
     * that defines it. A second word for the central noun would be a product
     * decision made by accident, in a translation.
     */
    expect(ES['shell.tickets']).toBe('Pedidos');
    expect(Object.values(ES).join(' ')).not.toMatch(/\btickets?\b/i);
  });
});
