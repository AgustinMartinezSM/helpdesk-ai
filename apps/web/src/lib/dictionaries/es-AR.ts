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
  /**
   * "Titular" is the repository's own word — ADR 0024 calls the operation
   * transferring "la titularidad" — and it has the useful property of not
   * gendering the person. So do "Responsable", "Solicitante" and "Miembro".
   *
   * Where Spanish offers no neutral form the masculine generic is used, which
   * is what Argentine workplace software does. Inventing "administrador/a" or
   * "administradore" would be a product-voice decision, and a translation is
   * not where a product decides how it addresses people. Named here so the
   * choice is visible rather than assumed.
   *
   * "Técnico" is not chosen here either: it is what the product has said for
   * `agent` since before this dictionary existed.
   */
  roleTemplate: {
    owner: 'Titular',
    organization_admin: 'Administrador',
    branch_manager: 'Responsable de sucursal',
    service_desk_manager: 'Responsable de mesa de ayuda',
    team_manager: 'Responsable de equipo',
    agent: 'Técnico',
    requester: 'Empleado',
    auditor: 'Auditor',
    unknown: 'Miembro',
  },
  globalRole: {
    user: 'Empleado',
    agent: 'Técnico',
    admin: 'Administrador',
  },
  newTicket: {
    title: 'Pedido nuevo',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para abrir un pedido.',
    signIn: 'Iniciar sesión',
    formLabel: 'formulario de pedido nuevo',
    subject: 'Título',
    subjectPlaceholder: 'Resumí el problema',
    description: 'Descripción',
    descriptionPlaceholder: '¿Qué pasó? ¿Qué esperabas que pasara?',
    location: 'Lugar',
    noLocation: 'Sin lugar específico',
    workstation: 'Puesto de trabajo',
    noWorkstation: 'Sin puesto específico',
    rememberedNote: 'Esta computadora recordó su lugar.',
    forget: 'Olvidarlo',
    priority: 'Prioridad',
    submit: 'Crear el pedido',
    failed: 'No se pudo crear el pedido',
  },
  join: {
    title: 'Sumate a una organización',
    subtitle:
      'Pegá el código que te dio un administrador. Estos no se mandan por mail: si no tenés uno, pedíselo a quien te invitó.',
    codeRequired: 'Pegá el código de invitación que te dieron.',
    loading: 'Cargando',
    signedOutTitle: 'Iniciá sesión para usar tu invitación',
    signedOutBody:
      'Una invitación la usa la persona a la que fue dirigida, así que primero necesitás una cuenta.',
    createAccount: 'Crear una cuenta',
    signIn: 'Iniciar sesión',
    joinedTitle: 'Ya estás adentro — {organization}',
    joinedAs: 'Entraste como {role}.',
    alreadyBelonged:
      'Ya pertenecías a {organization}, así que tu acceso no cambió.',
    goToRequests: 'Ir a los pedidos',
    previewLabel: 'Invitación',
    invitedYou: '{organization} te invitó a entrar como {role}.',
    confirm: 'Sumarme a {organization}',
    cancel: 'Cancelar',
    formLabel: 'formulario de invitación',
    code: 'Código de invitación',
    continue: 'Continuar',
    readFailed: 'No se pudo leer ese código',
    useFailed: 'No se pudo usar ese código',
  },
  organizationNew: {
    title: 'Creá tu organización',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody:
      'Iniciá sesión y después vas a poder crear una organización.',
    signIn: 'Iniciar sesión',
    createdBody:
      'Quedaste como titular. Registrá las sucursales desde las que trabajás y después invitá a las personas que trabajan ahí.',
    createdAction: 'Configurarla',
    name: 'Nombre de la organización',
    namePlaceholder: 'Ferretería Sur',
    invitedInstead: '¿Alguien ya te invitó?',
    useCodeInstead: 'Usá tu código',
  },
  common: {
    somethingWentWrong: 'Algo salió mal',
  },
};
