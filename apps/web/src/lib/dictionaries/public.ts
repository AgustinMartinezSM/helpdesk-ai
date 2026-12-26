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
    title: 'De “no anda” a “ya está”',
    lead: 'Los pedidos internos de un comercio con varias sucursales, en un solo lugar: dónde pasa, qué equipo lo tiene y cómo termina.',
    demoTitle: 'Probalo ahora',
    demoNote:
      'Demo con datos inventados. Sin registro, y lo que hagas queda solo en tu navegador.',
    localNote:
      'Esta copia usa la plataforma completa, así que necesitás una cuenta.',
    exampleTitle: 'El posnet de la caja 2 no conecta',
    examplePlace: 'Puerto · Caja 2',
    exampleLabel: 'Ejemplo de un pedido en curso',
    exampleSteps: [
      { who: 'Caro avisa', when: '9:38' },
      { who: 'Sistemas lo toma', when: '10:24' },
      { who: 'Caro confirma', when: 'Falta' },
    ],
    reasons: [
      {
        title: 'Se avisa desde el celular',
        text: 'Eligiendo la sucursal y la caja. Sin llamar a nadie.',
      },
      {
        title: 'Se ve en qué está',
        text: 'Cada pedido muestra su avance, la conversación y todo lo que pasó, con fecha y hora.',
      },
      {
        title: 'Se cierra de verdad',
        text: 'Quien lo pidió confirma que volvió a andar.',
      },
    ],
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
    title: 'From “it’s broken” to “it’s done”',
    lead: 'Internal requests for a shop with several branches, in one place: where it happens, which team has it and how it ends.',
    demoTitle: 'Try it now',
    demoNote:
      'A demo with invented data. No sign-up, and whatever you do stays in your browser.',
    localNote: 'This copy uses the full platform, so you need an account.',
    exampleTitle: 'The card reader at till 2 will not connect',
    examplePlace: 'Puerto · Till 2',
    exampleLabel: 'Example of a request in progress',
    exampleSteps: [
      { who: 'Caro reports it', when: '9:38' },
      { who: 'IT takes it', when: '10:24' },
      { who: 'Caro confirms', when: 'Not yet' },
    ],
    reasons: [
      {
        title: 'Report it from a phone',
        text: 'Pick the branch and the till. No need to call anybody.',
      },
      {
        title: 'See where it stands',
        text: 'Every request shows its progress, the conversation and everything that happened, with dates and times.',
      },
      {
        title: 'Done means done',
        text: 'The person who asked confirms it works again.',
      },
    ],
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
