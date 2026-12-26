import type { DemoRole } from '../../lib/demo/config';
import type { LocaleSegment } from '../../lib/locale';

interface DemoCopy {
  notice: string;
  playing: string;
  reset: string;
  resetDone: string;
  chooseTitle: string;
  chooseBody: string;
  roles: Record<DemoRole, { name: string; short: string; does: string }>;
}

export const DEMO_COPY: Record<LocaleSegment, DemoCopy> = {
  es: {
    notice: 'Demo con datos inventados',
    playing: 'Ver como',
    reset: 'Empezar de nuevo',
    resetDone: 'La demo volvió al principio.',
    chooseTitle: '¿Quién sos hoy?',
    chooseBody: 'En la demo no hace falta cuenta. Elegí un papel y entrá.',
    roles: {
      owner: {
        name: 'Soy la dueña',
        short: 'Marta, dueña',
        does: 'Todos los pedidos, la gente y las sucursales',
      },
      support: {
        name: 'Soy de soporte',
        short: 'Nico, soporte',
        does: 'Responder, avanzar y pedirle una mano a Helpi',
      },
      till: {
        name: 'Estoy en la caja',
        short: 'Caro, caja',
        does: 'Avisar que algo no anda',
      },
    },
  },
  en: {
    notice: 'Demo with invented data',
    playing: 'View as',
    reset: 'Start over',
    resetDone: 'The demo is back to the start.',
    chooseTitle: 'Who are you today?',
    chooseBody: 'The demo needs no account. Pick a role and go in.',
    roles: {
      owner: {
        name: 'I own the shop',
        short: 'Marta, owner',
        does: 'Every request, the people and the branches',
      },
      support: {
        name: 'I work in support',
        short: 'Nico, support',
        does: 'Reply, move things along and get help from Helpi',
      },
      till: {
        name: 'I am at the till',
        short: 'Caro, till',
        does: 'Report that something is broken',
      },
    },
  },
};
