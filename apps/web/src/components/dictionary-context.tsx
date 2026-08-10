'use client';

import { createContext, useContext } from 'react';
import { enUS, type ProductDictionary } from '../lib/dictionaries/en-US';

/**
 * Carries the product dictionary from the segment's server layout down to the
 * client screens that render it (Sprint 10.9).
 *
 * The default is the English dictionary rather than `null`, and that is a
 * decision rather than laziness. A `null` default forces every consumer to
 * handle an impossible case, and the handling is what rots: somebody writes
 * `dict?.shell.tickets ?? ''` and a missing provider becomes a blank label
 * instead of an obvious one. With a real dictionary as the default, a screen
 * rendered outside the provider shows English — wrong, visibly, and in a way
 * that names itself.
 *
 * It also means the spec suite renders in English without any harness, which
 * is what keeps the roughly three hundred existing assertions on English copy
 * meaningful instead of rewritten.
 */
const DictionaryContext = createContext<ProductDictionary>(enUS);

export function DictionaryProvider({
  dictionary,
  children,
}: {
  dictionary: ProductDictionary;
  children: React.ReactNode;
}) {
  return (
    <DictionaryContext.Provider value={dictionary}>
      {children}
    </DictionaryContext.Provider>
  );
}

/** The strings for the current language. */
export function useDictionary(): ProductDictionary {
  return useContext(DictionaryContext);
}
