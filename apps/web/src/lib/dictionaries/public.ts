import type { LocaleSegment } from '../locale';

/**
 * Copy for the landing page and for the header and footer around the public
 * pages. Kept out of the product dictionary so the signed-in app does not
 * download it.
 */
const es = {
  skipToContent: 'Ir al contenido',
  inEnglish: 'Esta página todavía está solo en inglés.',
  nav: {
    '/': 'Inicio',
    '/how-it-works': 'Cómo funciona',
    '/features': 'Funciones',
    '/security': 'Seguridad',
    '/engineering': 'Ingeniería',
    '/about': 'El proyecto',
    '/contact': 'Contacto',
  } as Record<string, string>,
  openApp: 'Ir a los pedidos',
  signIn: 'Ingresar',
  tryDemo: 'Probar la demo',
  openMenu: 'Abrir el menú',
  closeMenu: 'Cerrar el menú',
  menu: 'Menú del sitio',
  mainNav: 'Principal',
  otherLanguage: 'English',
  footer: {
    tagline:
      'Mesa de ayuda para los pedidos internos de un comercio: dónde pasa, qué equipo lo tiene y cómo termina.',
    status: 'Proyecto de portfolio, en desarrollo',
    product: 'Producto',
    trust: 'Por dentro',
    elsewhere: 'En otros lados',
    email: 'Mail',
    attribution: 'Diseñado y desarrollado por Agustín Martínez.',
    demoNote: 'Demo con datos inventados, dentro de tu navegador.',
    localNote: 'La plataforma completa corre en tu computadora.',
  },
  landing: {
    metaTitle: 'HelpDesk AI: de “no anda” a “ya está”',
    title: 'De “no\u00a0anda” a\u00a0“ya\u00a0está”',
    lead: 'Los pedidos internos de un comercio con varias sucursales, en un solo lugar: dónde pasa, qué equipo lo tiene y cómo termina.',
    demoTitle: 'Probalo ahora',
    demoNote:
      'Demo con datos inventados. Sin registro, y lo que hagas queda solo en tu navegador.',
    localNote:
      'Esta copia usa la plataforma completa, así que necesitás una cuenta.',
    slips: [
      { note: 'Se cortó internet', source: 'Centro, 9:12' },
      { note: 'Faltan bolsas', source: 'lo dijo alguien de Norte' },
      { note: 'No anda el posnet!!', source: 'papelito en el mostrador' },
      { note: 'La impresora otra vez', source: '¿cuál?' },
    ],
    story: {
      label: 'Cómo avanza un pedido',
      note: 'No anda el posnet!!',
      title: 'El posnet de la caja 2 no conecta',
      facts: [
        { name: 'Dónde', value: 'Puerto, caja 2' },
        { name: 'Lo tiene', value: 'Nico, de Sistemas' },
        { name: 'Novedad', value: 'Cable nuevo. Probá ahora.' },
      ],
      done: 'Ya está',
      steps: [
        {
          title: 'Empieza así',
          text: 'Un papelito, un grito, un mensaje perdido. Nadie sabe de qué caja es ni quién se ocupa.',
          state: 'Suelto',
          time: '9:36',
        },
        {
          title: 'Caro dice dónde',
          text: 'Desde el celular elige la sucursal y la caja. Si ya hay un pedido parecido abierto, se lo muestra.',
          state: 'Abierto',
          time: '9:38',
        },
        {
          title: 'Nico lo toma',
          text: 'Queda a su nombre y el equipo lo ve. Nadie más sale a arreglar lo mismo.',
          state: 'En curso',
          time: '10:24',
        },
        {
          title: 'Cuenta qué hizo',
          text: 'La respuesta queda en el pedido, con fecha y hora. Caro no tiene que llamar para preguntar.',
          state: 'En curso',
          time: '10:51',
        },
        {
          title: 'Caro confirma',
          text: 'Se cierra cuando quien lo pidió dice que volvió a andar.',
          state: 'Resuelto',
          time: '10:55',
        },
      ],
    },
    againTitle: 'Ahora hacelo vos',
    helpiTitle: 'Helpi resume y propone. Vos decidís.',
    helpiText:
      'Lee el pedido, lo resume y prepara una respuesta. No manda nada ni cambia un pedido por su cuenta.',
    helpiDemo:
      'En la demo sus respuestas ya están preparadas. En la plataforma completa las escribe el modelo que conectes.',
    builtTitle: 'Cómo está hecho',
    builtText:
      'Diez aplicaciones en NestJS y una web en Next.js, con PostgreSQL, RabbitMQ y Redis. Cada servicio tiene su base de datos, y la propia base impide que una empresa vea los datos de otra.',
    code: 'Ver el código en GitHub',
    engineering: 'Leer las decisiones técnicas',
    engineeringNote: 'en inglés',
  },
};

export type PublicDictionary = typeof es;

const en: PublicDictionary = {
  skipToContent: 'Skip to content',
  inEnglish: '',
  nav: {
    '/': 'Home',
    '/how-it-works': 'How it works',
    '/features': 'Features',
    '/security': 'Security',
    '/engineering': 'Engineering',
    '/about': 'About',
    '/contact': 'Contact',
  },
  openApp: 'Open app',
  signIn: 'Sign in',
  tryDemo: 'Try the demo',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  menu: 'Site menu',
  mainNav: 'Main',
  otherLanguage: 'Español',
  footer: {
    tagline:
      'Help desk for internal requests: where it happens, which team has it and how it ends.',
    status: 'Portfolio project, in active development',
    product: 'Product',
    trust: 'Under the hood',
    elsewhere: 'Elsewhere',
    email: 'Email',
    attribution: 'Designed and developed by Agustín Martínez.',
    demoNote: 'A demo with invented data, inside your browser.',
    localNote: 'The full platform runs on your own computer.',
  },
  landing: {
    metaTitle: 'HelpDesk AI: from “it’s broken” to “it’s done”',
    title: 'From “it’s\u00a0broken” to\u00a0“it’s\u00a0done”',
    lead: 'Internal requests for a shop with several branches, in one place: where it happens, which team has it and how it ends.',
    demoTitle: 'Try it now',
    demoNote:
      'A demo with invented data. No sign-up, and whatever you do stays in your browser.',
    localNote: 'This copy uses the full platform, so you need an account.',
    slips: [
      { note: 'Internet is down', source: 'Centro, 9:12' },
      { note: 'We need bags', source: 'someone from Norte said' },
      { note: 'Card reader broken!!', source: 'a note on the counter' },
      { note: 'The printer, again', source: 'which one?' },
    ],
    story: {
      label: 'How a request moves along',
      note: 'Card reader broken!!',
      title: 'Card reader at till 2 will not connect',
      facts: [
        { name: 'Where', value: 'Puerto, till 2' },
        { name: 'Owner', value: 'Nico, from IT' },
        { name: 'Update', value: 'New cable. Try it now.' },
      ],
      done: 'It’s done',
      steps: [
        {
          title: 'It starts like this',
          text: 'A note, a shout, a lost message. Nobody knows which till it is or who is on it.',
          state: 'Loose',
          time: '9:36',
        },
        {
          title: 'Caro says where',
          text: 'She picks the branch and the till on her phone. If a similar request is already open, it shows up.',
          state: 'Open',
          time: '9:38',
        },
        {
          title: 'Nico takes it',
          text: 'It is in his name and the team can see it. Nobody else sets off to fix the same thing.',
          state: 'In progress',
          time: '10:24',
        },
        {
          title: 'He says what he did',
          text: 'The reply stays on the request, with date and time. Caro does not have to call and ask.',
          state: 'In progress',
          time: '10:51',
        },
        {
          title: 'Caro confirms',
          text: 'It closes when the person who asked says it works again.',
          state: 'Resolved',
          time: '10:55',
        },
      ],
    },
    againTitle: 'Now you try',
    helpiTitle: 'Helpi sums up and suggests. You decide.',
    helpiText:
      'It reads the request, sums it up and drafts a reply. It never sends anything or changes a request on its own.',
    helpiDemo:
      'In the demo its answers were prepared in advance. On the full platform, the model you connect writes them.',
    builtTitle: 'How it is built',
    builtText:
      'Ten NestJS applications and a Next.js web app, with PostgreSQL, RabbitMQ and Redis. Each service owns its database, and the database itself stops one company from reading another’s data.',
    code: 'See the code on GitHub',
    engineering: 'Read the technical decisions',
    engineeringNote: '',
  },
};

const PUBLIC: Record<LocaleSegment, PublicDictionary> = { es, en };

export function getPublicDictionary(locale: LocaleSegment): PublicDictionary {
  return PUBLIC[locale];
}
