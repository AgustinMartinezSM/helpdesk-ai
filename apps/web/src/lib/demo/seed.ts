import { PERMISSIONS } from '@helpdesk-ai/security/permissions';
import type { SuggestionOutput, SuggestionTask } from '../ai';
import type { Branch, Department, Station } from '../organization';
import type { DirectoryPerson, Invitation } from '../people';
import type { SupportTeamDetail } from '../teams';
import type { Ticket, TicketComment, TicketHistoryEntry } from '../tickets';

export type DemoLanguage = 'es' | 'en';

export interface DemoTicket {
  ticket: Ticket;
  comments: TicketComment[];
  history: TicketHistoryEntry[];
}

export interface DemoState {
  language: DemoLanguage;
  /** When the example was laid out; its "an hour ago" ages from here. */
  createdAt: string;
  organization: { organizationId: string; slug: string; name: string };
  people: DirectoryPerson[];
  memberBranches: Record<string, string[]>;
  branches: Branch[];
  departments: Department[];
  stations: Station[];
  teams: SupportTeamDetail[];
  invitations: Invitation[];
  tickets: DemoTicket[];
}

const P = PERMISSIONS;

const MANAGEMENT = [
  P.ORGANIZATION_READ,
  P.ORGANIZATION_UPDATE,
  P.PEOPLE_READ,
  P.PEOPLE_UPDATE,
  P.PEOPLE_INVITE,
  P.PEOPLE_SUSPEND,
  P.PEOPLE_ASSIGN_ROLES,
  P.BRANCHES_READ,
  P.BRANCHES_MANAGE_MEMBERS,
  P.BRANCHES_CREATE,
  P.BRANCHES_UPDATE,
  P.TEAMS_MANAGE,
  P.ROUTING_MANAGE,
  P.TICKETS_READ_TEAM,
  P.TICKETS_CREATE,
  P.TICKETS_READ_OWN,
  P.TICKETS_READ_ALL,
  P.TICKETS_ASSIGN_SELF,
  P.TICKETS_ASSIGN_AGENT,
  P.TICKETS_REPLY_PUBLIC,
  P.TICKETS_NOTE_INTERNAL,
  P.TICKETS_CHANGE_STATUS,
];

/**
 * What each role may do, following the organizations service. The one thing
 * left out is importing people from a file, which the demo cannot answer.
 */
export const DEMO_PERMISSIONS: Record<string, string[]> = {
  owner: MANAGEMENT,
  agent: [
    P.ORGANIZATION_READ,
    P.PEOPLE_READ,
    P.TICKETS_CREATE,
    P.TICKETS_READ_OWN,
    P.TICKETS_READ_ALL,
    P.TICKETS_READ_TEAM,
    P.TICKETS_ASSIGN_SELF,
    P.TICKETS_ASSIGN_AGENT,
    P.TICKETS_REPLY_PUBLIC,
    P.TICKETS_NOTE_INTERNAL,
    P.TICKETS_CHANGE_STATUS,
  ],
  requester: [P.ORGANIZATION_READ, P.TICKETS_CREATE, P.TICKETS_READ_OWN],
};

const MARTA = 'demo-marta';
const NICO = 'demo-nico';
const VALE = 'demo-vale';
const CARO = 'demo-caro';
const TOMI = 'demo-tomi';

interface Example {
  id: string;
  title: string;
  description: string;
  status: Ticket['status'];
  priority: Ticket['priority'];
  category: string;
  requesterId: string;
  assigneeId: string | null;
  branchId: string;
  stationId: string | null;
  teamId: string | null;
  /** Minutes ago. */
  opened: number;
  started?: number;
  resolved?: number;
  closed?: number;
  comments?: Array<{
    by: string;
    ago: number;
    text: string;
    internal?: boolean;
  }>;
}

/** Casa Norte: an invented shop with three branches and a normal morning. */
export function createSeed(language: DemoLanguage): DemoState {
  const say = (es: string, en: string) => (language === 'es' ? es : en);
  const now = Date.now();
  const ago = (minutes: number) =>
    new Date(now - minutes * 60_000).toISOString();

  const person = (
    userId: string,
    displayName: string,
    email: string,
    roleTemplate: string,
  ): DirectoryPerson => ({
    userId,
    displayName,
    email,
    roleTemplate,
    preferredName: null,
    phone: null,
    registeredAt: ago(60 * 24 * 120),
    status: 'active',
  });

  const branch = (branchId: string, name: string): Branch => ({
    branchId,
    code: branchId,
    name,
    status: 'active',
    timezone: null,
    address: null,
  });

  const station = (
    stationId: string,
    branchId: string,
    name: string,
  ): Station => ({
    stationId,
    branchId,
    code: stationId,
    name,
    area: null,
    responsibleUserId: null,
    status: 'active',
  });

  const examples: Example[] = [
    {
      id: 'posnet-caja-2',
      title: say(
        'El posnet de la caja 2 no conecta',
        'The card reader at till 2 will not connect',
      ),
      description: say(
        'Dice “sin conexión” desde que abrimos. Los clientes solo pueden pagar en efectivo.',
        'It has said “no connection” since we opened. Customers can only pay in cash.',
      ),
      status: 'open',
      priority: 'urgent',
      category: 'hardware',
      requesterId: CARO,
      assigneeId: null,
      branchId: 'puerto',
      stationId: 'puerto-caja-2',
      teamId: null,
      opened: 42,
    },
    {
      id: 'aire-del-salon',
      title: say(
        'Gotea el aire del salón',
        'The air conditioner is dripping on the shop floor',
      ),
      description: say(
        'Cae agua cerca de la góndola de pinturas. Pusimos un balde y un cartel de piso mojado.',
        'Water is falling next to the paint shelves. We put a bucket and a wet floor sign.',
      ),
      status: 'open',
      priority: 'high',
      category: 'other',
      requesterId: TOMI,
      assigneeId: null,
      branchId: 'centro',
      stationId: 'centro-salon',
      teamId: 'mantenimiento',
      opened: 65,
    },
    {
      id: 'tickets-caja-2',
      title: say(
        'La caja 2 no imprime tickets',
        'Till 2 is not printing receipts',
      ),
      description: say(
        'La impresora prende, pero el papel sale en blanco. Ya cambiamos el rollo.',
        'The printer turns on but the paper comes out blank. We already changed the roll.',
      ),
      status: 'in_progress',
      priority: 'urgent',
      category: 'hardware',
      requesterId: TOMI,
      assigneeId: NICO,
      branchId: 'centro',
      stationId: 'centro-caja-2',
      teamId: 'sistemas',
      opened: 95,
      started: 50,
      comments: [
        {
          by: NICO,
          ago: 49,
          text: say(
            'Lo tomo yo. ¿El rollo nuevo es térmico? Si lo rayás con la uña y queda una marca, sí.',
            'I have it. Is the new roll thermal paper? If scratching it with a nail leaves a mark, it is.',
          ),
        },
        {
          by: TOMI,
          ago: 40,
          text: say(
            'No deja marca. Creo que compramos el común.',
            'No mark. I think we bought the ordinary kind.',
          ),
        },
        {
          by: NICO,
          ago: 38,
          internal: true,
          text: say(
            'Llevar dos rollos térmicos del depósito y avisar en compras.',
            'Take two thermal rolls from the storeroom and tell purchasing.',
          ),
        },
      ],
    },
    {
      id: 'wifi-deposito',
      title: say('No anda el wifi del depósito', 'The storeroom wifi is down'),
      description: say(
        'El lector de códigos se desconecta y cargamos la mercadería a mano.',
        'The barcode scanner drops out and we are typing the stock in by hand.',
      ),
      status: 'in_progress',
      priority: 'high',
      category: 'network',
      requesterId: CARO,
      assigneeId: NICO,
      branchId: 'puerto',
      stationId: 'puerto-deposito',
      teamId: 'sistemas',
      opened: 60 * 27,
      started: 60 * 25,
      comments: [
        {
          by: NICO,
          ago: 60 * 25,
          text: say(
            'El repetidor no responde. Pedí uno para probar.',
            'The repeater is not answering. I asked for another one to test.',
          ),
        },
      ],
    },
    {
      id: 'entrar-a-mi-cuenta',
      title: say('No puedo entrar a mi cuenta', 'I cannot get into my account'),
      description: say(
        'Cambié la contraseña el viernes y ahora no me acepta ni la nueva ni la vieja.',
        'I changed my password on Friday and now neither the new one nor the old one works.',
      ),
      status: 'in_progress',
      priority: 'medium',
      category: 'access',
      requesterId: TOMI,
      assigneeId: VALE,
      branchId: 'centro',
      stationId: 'centro-administracion',
      teamId: 'sistemas',
      opened: 130,
      started: 110,
    },
    {
      id: 'cambiar-el-toner',
      title: say('Cambiar el tóner', 'Replace the toner'),
      description: say(
        'La impresora de administración sale muy clara.',
        'The office printer is printing very faintly.',
      ),
      status: 'resolved',
      priority: 'low',
      category: 'hardware',
      requesterId: CARO,
      assigneeId: VALE,
      branchId: 'puerto',
      stationId: null,
      teamId: 'mantenimiento',
      opened: 60 * 22,
      started: 60 * 20,
      resolved: 75,
      comments: [
        {
          by: VALE,
          ago: 75,
          text: say(
            'Listo, tóner nuevo. ¿Me confirmás que imprime bien?',
            'Done, new toner. Can you confirm it prints well?',
          ),
        },
      ],
    },
    {
      id: 'luz-de-la-vidriera',
      title: say('La luz de la vidriera parpadea', 'The window light flickers'),
      description: say(
        'Parpadea desde el martes a la tarde.',
        'It has flickered since Tuesday afternoon.',
      ),
      status: 'closed',
      priority: 'low',
      category: 'other',
      requesterId: TOMI,
      assigneeId: VALE,
      branchId: 'centro',
      stationId: 'centro-salon',
      teamId: 'mantenimiento',
      opened: 60 * 72,
      started: 60 * 70,
      resolved: 60 * 48,
      closed: 60 * 47,
    },
  ];

  return {
    language,
    createdAt: new Date(now).toISOString(),
    organization: {
      organizationId: 'casa-norte',
      slug: 'casa-norte',
      name: 'Casa Norte',
    },
    people: [
      person(MARTA, 'Marta', 'marta@casanorte.example', 'owner'),
      person(NICO, 'Nico', 'nico@casanorte.example', 'agent'),
      person(VALE, 'Vale', 'vale@casanorte.example', 'agent'),
      person(CARO, 'Caro', 'caro@casanorte.example', 'requester'),
      person(TOMI, 'Tomi', 'tomi@casanorte.example', 'requester'),
    ],
    memberBranches: {
      [CARO]: ['puerto'],
      [TOMI]: ['centro'],
    },
    branches: [
      branch('centro', 'Centro'),
      branch('puerto', 'Puerto'),
      branch('constitucion', 'Constitución'),
    ],
    departments: [
      {
        departmentId: 'centro-ventas',
        branchId: 'centro',
        name: say('Ventas', 'Sales'),
        status: 'active',
      },
      {
        departmentId: 'puerto-ventas',
        branchId: 'puerto',
        name: say('Ventas', 'Sales'),
        status: 'active',
      },
    ],
    stations: [
      station('centro-caja-1', 'centro', say('Caja 1', 'Till 1')),
      station('centro-caja-2', 'centro', say('Caja 2', 'Till 2')),
      station('centro-salon', 'centro', say('Salón', 'Shop floor')),
      station(
        'centro-administracion',
        'centro',
        say('Administración', 'Office'),
      ),
      station('puerto-caja-1', 'puerto', say('Caja 1', 'Till 1')),
      station('puerto-caja-2', 'puerto', say('Caja 2', 'Till 2')),
      station('puerto-deposito', 'puerto', say('Depósito', 'Storeroom')),
      station('constitucion-caja-1', 'constitucion', say('Caja 1', 'Till 1')),
    ],
    teams: [
      {
        teamId: 'sistemas',
        code: 'sistemas',
        name: say('Sistemas', 'IT'),
        status: 'active',
        memberUserIds: [NICO, VALE],
        branchIds: [],
      },
      {
        teamId: 'mantenimiento',
        code: 'mantenimiento',
        name: say('Mantenimiento', 'Maintenance'),
        status: 'active',
        memberUserIds: [VALE],
        branchIds: [],
      },
    ],
    invitations: [],
    tickets: examples.map((example) => layOut(example, ago)),
  };
}

function layOut(example: Example, ago: (minutes: number) => string) {
  const history: TicketHistoryEntry[] = [
    { action: 'created', detail: null, createdAt: ago(example.opened) },
  ];
  const moved = (minutes: number | undefined, detail: string) => {
    if (minutes !== undefined) {
      history.push({
        action: 'status_changed',
        detail,
        createdAt: ago(minutes),
      });
    }
  };
  moved(example.started, 'open -> in_progress');
  moved(example.resolved, 'in_progress -> resolved');
  moved(example.closed, 'resolved -> closed');

  const comments = (example.comments ?? []).map(
    (entry, index): TicketComment => ({
      id: `${example.id}-${index}`,
      authorId: entry.by,
      body: entry.text,
      internal: entry.internal ?? false,
      createdAt: ago(entry.ago),
    }),
  );
  for (const comment of comments) {
    history.push({
      action: 'comment_added',
      detail: comment.internal ? 'internal' : 'public',
      createdAt: comment.createdAt,
    });
  }
  history.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  const ticket: Ticket = {
    id: example.id,
    title: example.title,
    description: example.description,
    status: example.status,
    priority: example.priority,
    category: example.category,
    requesterId: example.requesterId,
    assigneeId: example.assigneeId,
    branchId: example.branchId,
    operationalStationId: example.stationId,
    assignedTeamId: example.teamId,
    createdAt: ago(example.opened),
    updatedAt: history[history.length - 1].createdAt,
  };
  return { ticket, comments, history };
}

type Answers = Record<SuggestionTask, SuggestionOutput>;

/**
 * Helpi's answers for the example requests, written in advance. No model runs
 * in the demo, and the panel says so above them.
 */
export function preparedAnswers(
  ticketId: string,
  language: DemoLanguage,
): Answers | null {
  const say = (es: string, en: string) => (language === 'es' ? es : en);
  const answers: Record<string, Answers> = {
    'posnet-caja-2': {
      summary: {
        text: say(
          'El posnet de la caja 2 no tiene conexión desde la apertura y no pueden cobrar con tarjeta.',
          'The card reader at till 2 has had no connection since opening, so they cannot take cards.',
        ),
        bullets: [
          say('Solo cobran en efectivo.', 'They are only taking cash.'),
          say(
            'No dice si la caja 1 tiene el mismo problema.',
            'It does not say whether till 1 has the same problem.',
          ),
        ],
      },
      classification: {
        category: 'network',
        confidence: 0.82,
        rationale: say(
          'Dice “sin conexión”. Puede ser la red y no el aparato.',
          'It says “no connection”. It may be the network and not the device.',
        ),
      },
      priority: {
        priority: 'urgent',
        confidence: 0.94,
        rationale: say(
          'Frena los cobros con tarjeta en horario de atención.',
          'It stops card payments during opening hours.',
        ),
      },
      reply: {
        body: say(
          'Hola, Caro. Ya lo estoy viendo. Mientras tanto, si la caja 1 cobra con tarjeta, mandá a los clientes para ahí.',
          'Hi Caro. I am on it. Meanwhile, if till 1 can take cards, please send customers there.',
        ),
        followUpQuestion: say(
          '¿El posnet muestra la señal del wifi arriba a la derecha?',
          'Does the reader show the wifi signal at the top right?',
        ),
      },
    },
    'aire-del-salon': {
      summary: {
        text: say(
          'El aire del salón pierde agua cerca de las pinturas. Ya hay un balde y un cartel.',
          'The shop floor air conditioner is leaking near the paint. There is a bucket and a sign.',
        ),
        bullets: [
          say('Hay riesgo de que alguien se resbale.', 'Somebody could slip.'),
        ],
      },
      classification: {
        category: 'other',
        confidence: 0.7,
        rationale: say(
          'Es un tema del local, no de sistemas.',
          'It is about the building, not about IT.',
        ),
      },
      priority: {
        priority: 'high',
        confidence: 0.86,
        rationale: say(
          'Hay agua en el piso donde pasan clientes.',
          'There is water on the floor where customers walk.',
        ),
      },
      reply: {
        body: say(
          'Hola, Tomi. Gracias por poner el cartel. Apagá el aire hasta que lo revisemos, así deja de gotear.',
          'Hi Tomi. Thanks for putting up the sign. Turn the unit off until we check it, so it stops dripping.',
        ),
        followUpQuestion: say(
          '¿El agua llegó a la mercadería?',
          'Did the water reach any stock?',
        ),
      },
    },
    'tickets-caja-2': {
      summary: {
        text: say(
          'La impresora de la caja 2 saca el papel en blanco porque el rollo nuevo no es térmico.',
          'The till 2 printer produces blank paper because the new roll is not thermal.',
        ),
        bullets: [
          say(
            'Tomi rayó el papel y no quedó marca.',
            'Tomi scratched the paper and it left no mark.',
          ),
          say(
            'Falta llevar rollos térmicos.',
            'Thermal rolls still have to be delivered.',
          ),
        ],
      },
      classification: {
        category: 'hardware',
        confidence: 0.91,
        rationale: say(
          'Habla de la impresora y del rollo.',
          'It talks about the printer and the roll.',
        ),
      },
      priority: {
        priority: 'high',
        confidence: 0.68,
        rationale: say(
          'La caja sigue cobrando y la solución ya se conoce. Podría bajar a alta.',
          'The till still works and the fix is known. It could go down to high.',
        ),
      },
      reply: {
        body: say(
          'Era eso, Tomi: el papel común no sirve para esta impresora. Te llevo dos rollos térmicos.',
          'That was it, Tomi: ordinary paper does not work in this printer. I am bringing two thermal rolls.',
        ),
        followUpQuestion: null,
      },
    },
    'wifi-deposito': {
      summary: {
        text: say(
          'El depósito no tiene wifi y cargan la mercadería a mano. El repetidor no responde.',
          'The storeroom has no wifi and stock is typed in by hand. The repeater is not answering.',
        ),
        bullets: [
          say(
            'No hay novedades desde que se pidió otro repetidor.',
            'There is no news since another repeater was requested.',
          ),
        ],
      },
      classification: {
        category: 'network',
        confidence: 0.96,
        rationale: say(
          'Nombra el wifi y el repetidor.',
          'It names the wifi and the repeater.',
        ),
      },
      priority: {
        priority: 'high',
        confidence: 0.8,
        rationale: say(
          'Pueden trabajar, pero más lento y con riesgo de errores.',
          'They can work, but slower and with a risk of mistakes.',
        ),
      },
      reply: {
        body: say(
          'Hola, Caro. Sigo con esto: el repetidor no responde y pedí otro para probar. Te aviso cuando llegue.',
          'Hi Caro. I am still on this: the repeater is not answering and I asked for another to test. I will tell you when it arrives.',
        ),
        followUpQuestion: null,
      },
    },
    'entrar-a-mi-cuenta': {
      summary: {
        text: say(
          'Tomi no puede entrar a su cuenta desde que cambió la contraseña el viernes.',
          'Tomi has been locked out since changing the password on Friday.',
        ),
        bullets: [],
      },
      classification: {
        category: 'access',
        confidence: 0.97,
        rationale: say(
          'Habla de contraseña y de entrar a la cuenta.',
          'It talks about a password and getting into an account.',
        ),
      },
      priority: {
        priority: 'medium',
        confidence: 0.77,
        rationale: say('Afecta a una sola persona.', 'It affects one person.'),
      },
      reply: {
        body: say(
          'Hola, Tomi. Lo reviso. No me mandes la contraseña por acá: si hace falta, la cambiás vos de nuevo.',
          'Hi Tomi. I am checking. Please do not send me the password here: if needed, you will reset it yourself.',
        ),
        followUpQuestion: say(
          '¿Qué dice la pantalla cuando intentás entrar?',
          'What does the screen say when you try to sign in?',
        ),
      },
    },
    'cambiar-el-toner': {
      summary: {
        text: say(
          'Se cambió el tóner. Falta que Caro confirme que imprime bien.',
          'The toner was replaced. Caro still has to confirm it prints well.',
        ),
        bullets: [],
      },
      classification: {
        category: 'hardware',
        confidence: 0.93,
        rationale: say('Habla de una impresora.', 'It talks about a printer.'),
      },
      priority: {
        priority: 'low',
        confidence: 0.9,
        rationale: say('Ya está resuelto.', 'It is already resolved.'),
      },
      reply: {
        body: say(
          'Hola, Caro. ¿Pudiste probar la impresora? Si anda bien, cerrá el pedido.',
          'Hi Caro. Did you get to try the printer? If it works, please close the request.',
        ),
        followUpQuestion: null,
      },
    },
  };
  return answers[ticketId] ?? null;
}
