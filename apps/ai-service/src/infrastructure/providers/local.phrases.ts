import type {
  AnswerLanguage,
  SuggestionCategory,
  TicketContext,
  TicketPriority,
} from '../../domain/suggestion';

type AuthorRole = TicketContext['messages'][number]['authorRole'];

/** Every sentence the local provider can say, in one language. */
export interface Phrases {
  categories: Record<SuggestionCategory, string>;
  statuses: Record<TicketContext['status'], string>;
  priorities: Record<TicketPriority, string>;
  roles: Record<AuthorRole, string>;
  /** What a technician would ask first if the thread does not answer it. */
  questions: Record<SuggestionCategory, string>;

  noDescription: string;
  standing(status: string, priority: string, category: string): string;
  thread(requester: number, staff: number, latest: string): string;
  noReplies: string;
  reported(opening: string): string;
  statusLine(status: string, priority: string): string;
  readsAs(category: string): string;
  latest(role: string, sentence: string): string;
  noRepliesYet: string;
  truncated: string;

  noKeywords: string;
  keywords(category: string, words: string): string;

  stopped(words: string): string;
  urgentWording(words: string, priority: string): string;
  canWait(words: string): string;
  noSignals: string;

  thanks(title: string): string;
  thanksAgain: string;
  resolved: string;
  working: string;
  pickingUp: string;
}

const en: Phrases = {
  categories: {
    access: 'account access',
    hardware: 'hardware',
    software: 'software',
    network: 'network or connectivity',
    billing: 'billing',
    other: 'general support',
  },
  statuses: {
    open: 'open',
    in_progress: 'in progress',
    resolved: 'resolved',
    closed: 'closed',
  },
  priorities: { low: 'low', medium: 'medium', high: 'high', urgent: 'urgent' },
  roles: { requester: 'requester', staff: 'staff' },
  questions: {
    access:
      'What exact message appears when you try to sign in, and when did it start?',
    hardware:
      'Which device and model is affected, and does the problem also happen undocked?',
    software:
      'Which version of the application are you on, and does the error happen every time?',
    network:
      'Are you on Wi-Fi, VPN or a cable, and does it affect other sites as well?',
    billing:
      'Which invoice or subscription number should we look at, and what amount do you see?',
    other:
      'Could you add one example of what you expected to happen and what happened instead?',
  },

  noDescription: 'no description was provided',
  // Phrased without an article so no label needs "a" vs "an" handling.
  standing: (status, priority, category) =>
    `Currently ${status} with ${priority} priority; the wording points to ${category}.`,
  thread: (requester, staff, latest) =>
    `The thread has ${requester} message(s) from the requester and ${staff} from staff; the latest is from the ${latest}.`,
  noReplies: 'No replies yet.',
  reported: (opening) => `Reported: ${opening}`,
  statusLine: (status, priority) => `Status: ${status}, priority ${priority}`,
  readsAs: (category) => `Reads as: ${category}`,
  latest: (role, sentence) => `Latest message (${role}): ${sentence}`,
  noRepliesYet: 'No replies on the thread yet',
  truncated:
    'Long ticket: this summary saw only the most recent part of the thread',

  noKeywords:
    'No category keywords matched, so this falls back to general support.',
  keywords: (category, words) => `Matched ${category} keywords: ${words}.`,

  stopped: (words) =>
    `Wording suggests work is stopped for more than one person: ${words}.`,
  urgentWording: (words, priority) =>
    `Urgency wording (${words}) suggests one step above the current ${priority} priority.`,
  canWait: (words) => `The requester signals it can wait (${words}).`,
  noSignals:
    'No urgency or patience signals in the text, so the current priority stands.',

  // The title is quoted rather than spliced into the sentence: it is someone
  // else's words and rarely fits a template grammatically.
  thanks: (title) =>
    `Thanks for reporting this. I have your report about “${title}”.`,
  thanksAgain: 'Thanks for the extra detail.',
  resolved:
    'I have marked this as resolved. If it is working on your side, you can confirm and close the ticket; if not, reopening it brings it straight back to me.',
  working:
    'I am working on it now and will update this ticket as soon as I have something concrete.',
  pickingUp:
    'I am picking this up now and will keep this ticket updated as I go.',
};

const es: Phrases = {
  categories: {
    access: 'acceso a una cuenta',
    hardware: 'un equipo',
    software: 'un programa',
    network: 'la red o la conexión',
    billing: 'facturación',
    other: 'soporte general',
  },
  statuses: {
    open: 'abierto',
    in_progress: 'en curso',
    resolved: 'resuelto',
    closed: 'cerrado',
  },
  priorities: { low: 'baja', medium: 'media', high: 'alta', urgent: 'urgente' },
  roles: { requester: 'quien lo pidió', staff: 'soporte' },
  questions: {
    access:
      '¿Qué dice exactamente la pantalla cuando intentás entrar, y desde cuándo pasa?',
    hardware: '¿Qué equipo es, y ya probaste apagarlo y volver a prenderlo?',
    software: '¿En qué programa pasa, y pasa siempre o solo a veces?',
    network: '¿Estás por wifi o por cable, y les pasa a otros equipos?',
    billing: '¿Qué número de factura es, y qué importe ves?',
    other: '¿Me contás un ejemplo de qué esperabas que pasara y qué pasó?',
  },

  noDescription: 'no tiene descripción',
  standing: (status, priority, category) =>
    `Está ${status}, con prioridad ${priority}. Por las palabras, parece ser de ${category}.`,
  thread: (requester, staff, latest) =>
    `Mensajes de quien lo pidió: ${requester}. De soporte: ${staff}. El último es de ${latest}.`,
  noReplies: 'Todavía no tiene respuestas.',
  reported: (opening) => `Avisaron: ${opening}`,
  statusLine: (status, priority) => `Estado: ${status}, prioridad ${priority}`,
  readsAs: (category) => `Parece ser de ${category}`,
  latest: (role, sentence) => `Último mensaje (${role}): ${sentence}`,
  noRepliesYet: 'Todavía no hay respuestas',
  truncated: 'Pedido largo: este resumen vio solo la parte más reciente',

  noKeywords:
    'Ninguna palabra apunta a una categoría, así que queda en soporte general.',
  keywords: (category, words) =>
    `Palabras que apuntan a ${category}: ${words}.`,

  stopped: (words) =>
    `Por las palabras, hay más de una persona sin poder trabajar: ${words}.`,
  urgentWording: (words, priority) =>
    `Dice que apura (${words}): conviene un paso más que la prioridad ${priority} actual.`,
  canWait: (words) => `Quien lo pidió dice que puede esperar (${words}).`,
  noSignals:
    'El texto no dice si apura o si puede esperar, así que queda la prioridad actual.',

  thanks: (title) => `Gracias por avisar. Recibí tu pedido: “${title}”.`,
  thanksAgain: 'Gracias por el dato.',
  resolved:
    'Ya lo marqué como resuelto. Si te anda bien, confirmalo y cerralo. Si no, reabrilo y me vuelve a llegar.',
  working:
    'Lo estoy viendo ahora. Apenas tenga algo concreto te lo cuento por acá.',
  pickingUp: 'Lo tomo ahora y te voy contando por acá.',
};

export const PHRASES: Record<AnswerLanguage, Phrases> = { en, es };
