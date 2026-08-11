import type { ProductDictionary } from './en-US';

/**
 * The product in es-AR, the primary language (Sprint 10.1's owner decision).
 *
 * TYPED, NOT DUCK-TYPED: annotating it `ProductDictionary` makes a missing key
 * a compile error and an invented key an excess-property error, so the two
 * languages cannot drift without the build saying so. That is the machinery
 * `brand-strategy.md` meant when it said the product waits "until the
 * machinery exists to keep two languages in step".
 *
 * VOSEO, NOT TUTEO — "iniciá", never "inicia". Helpi has spoken this way since
 * Sprint 10.1 and its spec enforces it; a second voice in the same product
 * would be worse than one language.
 *
 * THE VOCABULARY IS BORROWED, NOT INVENTED, and that is the part worth
 * defending. Helpi is the only es-AR copy this product has ever shipped, and
 * it says "pedido" for the everyday noun — "abrí un pedido nuevo", "encontrar
 * un pedido más rápido", "historial del pedido" — while using "ticket" only in
 * the one sentence that DEFINES it ("Un ticket es un pedido de ayuda que queda
 * ordenado"). So the navigation says Pedidos. Translating it "Tickets" would
 * have been the safe-looking choice and would have quietly given the product
 * two words for its central noun.
 */
export const esAR: ProductDictionary = {
  shell: {
    mainNav: 'Principal',
    tickets: 'Pedidos',
    people: 'Personas',
    organization: 'Organización',
    accountMenu: 'Menú de la cuenta',
    account: 'Cuenta',
  },
  account: {
    title: 'Cuenta',
    signOut: 'Cerrar sesión',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para ver los datos de tu cuenta.',
    signIn: 'Iniciar sesión',
    loading: 'Cargando la cuenta',
  },
  login: {
    title: 'Iniciar sesión',
    // "Bienvenido" would gender the reader; the warmth survives without it.
    subtitle: 'Qué bueno verte de nuevo: usá tu cuenta de trabajo.',
    formLabel: 'formulario de ingreso',
    email: 'Email',
    password: 'Contraseña',
    sharedWorkstation:
      'Computadora compartida: cerrame la sesión antes y cuando se cierre el navegador',
    submit: 'Iniciar sesión',
    failed: 'No se pudo iniciar sesión',
  },
  register: {
    title: 'Creá tu cuenta',
    subtitle: 'La contraseña la elegís vos. Nadie más la ve.',
    subtitleJoining:
      'Primero creá una cuenta; después vas a poder usar tu código de invitación.',
    formLabel: 'formulario de registro',
    email: 'Email',
    password: 'Contraseña',
    passwordHint:
      'Al menos {min} caracteres. Lo que importa es el largo: no hay reglas sobre qué caracteres usar.',
    submit: 'Crear cuenta',
    haveAccount: '¿Ya tenés una cuenta?',
    signIn: 'Iniciar sesión',
    failed: 'No se pudo crear la cuenta',
  },
  // Masculine, because they describe "el pedido".
  ticketStatus: {
    open: 'Abierto',
    in_progress: 'En curso',
    resolved: 'Resuelto',
    closed: 'Cerrado',
  },
  // Feminine, because they describe "la prioridad". The genders differ from
  // the block above on purpose; English hides the distinction and Spanish
  // cannot.
  ticketPriority: {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    urgent: 'Urgente',
  },
  tickets: {
    title: 'Pedidos',
    loading: 'Cargando los pedidos',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para ver y gestionar tus pedidos.',
    signIn: 'Iniciar sesión',
    total: '{total} en total',
    newTicket: 'Pedido nuevo',
    filterByStatus: 'Filtrar por estado',
    allStatuses: 'Todos',
    showTickets: 'Mostrar pedidos',
    allTeams: 'Todos los equipos',
    teamScopeNote:
      'Se muestran los pedidos de este equipo, más los que abriste vos.',
    emptyTitle: 'Todavía no hay pedidos',
    emptyBody:
      'Cuando algo necesite atención, abrí un pedido y el equipo lo toma.',
    emptyAction: 'Abrí tu primer pedido',
    noMatchTitle: 'Ningún pedido coincide',
    noMatchBody: 'Probá con otro estado.',
    statusChanged: 'El estado pasó a {status}',
  },
  common: {
    somethingWentWrong: 'Algo salió mal',
  },
};
