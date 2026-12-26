import { listTickets, type Ticket } from './tickets';

/**
 * Spotting a request somebody already made, by the words it shares with the
 * open ones. No model and no index: it runs over the tickets the reader may
 * already see, so it can never reveal somebody else's.
 */

/** Words that say something is wrong, or where, but not WHAT is wrong. */
const COMMON = new Set(
  `a al algo anda andan ante aun ayer bien caja cajas centro como con conecta
  conectar conexion cuando de del desde dice donde el ella en entre es esta
  estan este esto falla fallan funciona funcionan ha hace hay hoy la las lo los
  mal mas me mi mis mostrador muy nada ni no nos nuevo nuevos otra otro para
  pero por porque prende problema puede pueden puedo que quiere rota roto se si
  siempre sin sobre su sucursal sus tampoco tiene toda todo tras un una uno ya
  about after again an and another any are at be been branch broken but by
  cannot connect connection desk do does down for from get gets had has have
  help how in into is it its just my new not of off on only or our out please
  problem shop since so still stopped store that the their them there this till
  to too turns up very was we when will with work working works would`.split(
    /\s+/,
  ),
);

/** The start of a word, so "imprimir" and "imprime" count as the same. */
const STEM = 5;

function keywords(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .match(/[a-z]{2,}/g);
  return new Set(
    (words ?? [])
      .filter((word) => !COMMON.has(word))
      .map((word) => word.slice(0, STEM)),
  );
}

export interface Described {
  id?: string;
  title: string;
  branchId: string | null;
}

/** Open tickets that may be about the same thing, the closest first. */
export function findSimilar(
  described: Described,
  tickets: Ticket[],
  limit = 3,
): Ticket[] {
  const wanted = [...keywords(described.title)];
  if (wanted.length === 0) return [];
  return tickets
    .filter(
      ({ id, branchId }) =>
        id !== described.id &&
        // The same fault in two branches is two faults.
        (!branchId || !described.branchId || branchId === described.branchId),
    )
    .map((ticket) => {
      const words = keywords(`${ticket.title} ${ticket.description}`);
      const shared = wanted.filter((word) => words.has(word)).length;
      return { ticket, share: shared / wanted.length };
    })
    .filter(({ share }) => share >= 0.5)
    .sort((a, b) => b.share - a.share)
    .slice(0, limit)
    .map(({ ticket }) => ticket);
}

/** What is still being worked on, as far as the caller may see. */
export async function listUnfinished(accessToken: string): Promise<Ticket[]> {
  const pages = await Promise.all(
    (['open', 'in_progress'] as const).map((status) =>
      listTickets(accessToken, { status, take: 100 }),
    ),
  );
  return pages.flatMap(({ items }) => items);
}
