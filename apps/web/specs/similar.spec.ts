import { createSeed } from '../src/lib/demo/seed';
import { findSimilar } from '../src/lib/similar';

const tickets = createSeed('es')
  .tickets.map(({ ticket }) => ticket)
  .filter(({ status }) => status === 'open' || status === 'in_progress');

const found = (title: string, branchId: string | null = null, id?: string) =>
  findSimilar({ id, title, branchId }, tickets).map((ticket) => ticket.id);

describe('findSimilar', () => {
  it.each([
    ['No anda el posnet', 'posnet-caja-2'],
    ['POSNET roto!!', 'posnet-caja-2'],
    ['la impresora de tickets no funciona', 'tickets-caja-2'],
    ['Sin wifi', 'wifi-deposito'],
    ['El aire pierde agua', 'aire-del-salon'],
  ])('recognizes "%s"', (title, id) => {
    expect(found(title)).toEqual([id]);
  });

  it.each([
    '',
    'No anda',
    'La caja 2 no funciona',
    'Se rompió la persiana',
    'Faltan bolsas',
  ])('says nothing about "%s"', (title) => {
    expect(found(title)).toEqual([]);
  });

  it('does not mix branches, nor match a ticket with itself', () => {
    expect(found('No anda el posnet', 'puerto')).toEqual(['posnet-caja-2']);
    expect(found('No anda el posnet', 'centro')).toEqual([]);
    expect(found('No anda el posnet', 'puerto', 'posnet-caja-2')).toEqual([]);
  });

  it('finds nothing repeated among the example requests', () => {
    for (const { id, title, branchId } of tickets) {
      expect([id, found(title, branchId, id)]).toEqual([id, []]);
    }
  });
});
