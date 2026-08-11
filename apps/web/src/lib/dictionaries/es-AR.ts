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
  membershipStatus: {
    active: 'Activo',
    suspended: 'Suspendido',
    // "Removed" rather than "deactivated" is the product's word in English,
    // and "Dado de baja" is the phrase Argentine workplaces use for it.
    deactivated: 'Dado de baja',
    invited: 'Invitado',
  },
  people: {
    title: 'Personas',
    loading: 'Cargando las personas',
    loadFailed: 'No se pudo cargar',
    countOne: '{count} persona',
    countOther: '{count} personas',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para ver las personas de tu organización.',
    signIn: 'Iniciar sesión',
    noOrganizationTitle: 'Todavía no formás parte de ninguna organización',
    noOrganizationBody:
      'Si alguien te dio un código de invitación, podés usarlo para entrar.',
    useCode: 'Usar un código de invitación',
    forbiddenTitle: 'Acá no administrás personas',
    forbiddenBody:
      'Pedile acceso al directorio a alguien que administre tu organización.',
    inviteHeading: 'Invitá a alguien',
    inviteFormLabel: 'formulario de invitación',
    email: 'Dirección de email',
    emailPlaceholder: 'companero@empresa.com',
    role: 'Rol',
    createInvitation: 'Crear la invitación',
    inviteFailed: 'No se pudo invitar',
    codePanelLabel: 'Código de invitación',
    codeIntro:
      'Dale este código a {email}. Sirve una sola vez y vence el {date}.',
    copyCode: 'Copiar el código',
    done: 'Listo',
    codeWarning:
      'No lo mandamos a ningún lado. Pasáselo vos y guardalo bien: cualquiera que lo tenga puede entrar como {role}. No lo vas a poder ver de nuevo.',
    invitations: 'Invitaciones',
    loadingInvitations: 'Cargando las invitaciones',
    noInvitations: 'Todavía no hay invitaciones.',
    revoke: 'Anular',
    revokeQuestion: '¿La anulás?',
    revokeFailed: 'No se pudo anular',
    members: 'Integrantes',
    loadingMembers: 'Cargando los integrantes',
    manage: 'Administrar',
    close: 'Cerrar',
  },
  invitationState: {
    expired: 'Vencida',
    pending: 'Pendiente',
    accepted: 'Aceptada',
    revoked: 'Anulada',
  },
  memberAdmin: {
    loadFailed: 'No se pudo cargar',
    requestFailed: 'No se pudo completar',
    role: 'Rol',
    saveRole: 'Guardar el rol',
    roleChanged: '{name} ahora es {role}.',
    membershipGroup: 'Pertenencia',
    suspend: 'Suspender',
    suspendQuestion: '¿Lo suspendés?',
    suspendSubject: 'la pertenencia de {name}',
    suspended: '{name} quedó suspendido.',
    reinstate: 'Reincorporar',
    reinstated: '{name} está activo de nuevo.',
    remove: 'Dar de baja',
    removeQuestion: '¿Lo das de baja de la organización?',
    removeSubject: '{name} de la organización',
    removed: '{name} quedó fuera de la organización.',
    delayNote:
      'Un cambio de pertenencia se aplica la próxima vez que inicie sesión o que se renueve su sesión: hasta quince minutos.',
    branchesGroup: 'Sucursales',
    branches: 'Sucursales',
    archivedSuffix: ' (archivada)',
    saveBranches: 'Guardar las sucursales',
    branchesUpdated: 'Se actualizaron las sucursales de {name}.',
  },
  importPanel: {
    failed: 'No se pudo importar',
    templateDownloaded: 'Se descargó la plantilla.',
    chooseFile: 'Elegí un archivo CSV',
    codesLabel: 'Códigos de invitación',
    heading: 'Importar desde un archivo',
    note: 'Esto crea una invitación por cada fila y no manda nada. Vas a recibir un código por persona para repartir vos, y no los vas a poder ver de nuevo.',
    downloadTemplate: 'Descargar la plantilla',
    columnsHint:
      'Columnas: {columns}. Solo {emailColumn} es obligatoria. Una sucursal o un área que no exista se informa como error: nada se crea a partir de cómo esté escrito.',
    check: 'Revisar el archivo',
    inviteOne: 'Invitar a {count} persona',
    inviteOther: 'Invitar a {count} personas',
    dryRunSummary:
      'Se revisaron {total} fila(s): {invited} para invitar, {skipped} ya están, {failed} con problemas. Todavía no se creó nada.',
    appliedSummary:
      '{invited} invitadas, {skipped} salteadas, {failed} con problemas.',
    line: 'Línea {line}',
    downloadFailures: 'Descargar las filas que fallaron',
    codeIntro:
      'Un código por persona. Copialos ahora: es la única vez que existen.',
  },
  organization: {
    loadFailed: 'No se pudo cargar',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para configurar tu organización.',
    signIn: 'Iniciar sesión',
    noOrganizationTitle: 'Todavía no formás parte de ninguna organización',
    noOrganizationBody:
      'Si alguien te dio un código de invitación, podés usarlo para entrar.',
    useCode: 'Usar un código de invitación',
    forbiddenTitle: 'Acá no administrás esta organización',
    forbiddenBody:
      'Pedile a alguien que la administre si necesitás ver o cambiar sus sucursales y equipos de soporte.',
    addBranch: 'Agregar una sucursal',
    branchFormLabel: 'formulario de sucursal',
    code: 'Código',
    branchCodePlaceholder: 'local-12',
    name: 'Nombre',
    branchNamePlaceholder: 'Local 12',
    registerBranch: 'Registrar la sucursal',
    registerFailed: 'No se pudo registrar',
    branches: 'Sucursales',
    branchCountOne: '{count} sucursal',
    branchCountOther: '{count} sucursales',
    branchCodeHint:
      'El código identifica a esta sucursal en todos lados y después no se puede cambiar. El nombre sí.',
    teamCodeHint:
      'El código identifica a este equipo en todos lados y después no se puede cambiar. Un equipo nuevo empieza atendiendo a toda la organización; después podés limitarlo a ciertas sucursales.',
    loadingBranches: 'Cargando las sucursales',
    archived: 'Archivada',
    archive: 'Archivar',
    reopen: 'Reabrir',
    open: 'Abrir',
    close: 'Cerrar',
    supportTeams: 'Equipos de soporte',
    // The vocabulary Helpi already uses: "equipos de soporte" and "sucursal".
    supportTeamsHint:
      'Un equipo de soporte es el grupo que resuelve los pedidos. Pertenece a la organización y no a una sucursal, así que un mismo equipo puede atender todas las sucursales, varias o una sola. Esto no es un área: un área dice dónde trabaja alguien, un equipo de soporte dice qué arregla.',
    addTeam: 'Agregar un equipo de soporte',
    teamFormLabel: 'formulario de equipo de soporte',
    // Translated for the same reason "store-12" became "local-12": these are
    // examples of what to TYPE, and an example somebody would not write is
    // not an example.
    teamCodePlaceholder: 'soporte-it',
    teamNamePlaceholder: 'Soporte IT',
    createTeam: 'Crear el equipo',
    createFailed: 'No se pudo crear',
    loadingTeams: 'Cargando los equipos de soporte',
    saveFailed: 'No se pudo guardar',
  },
  identityPanel: {
    heading: 'Nombre',
    formLabel: 'formulario de nombre de la organización',
    name: 'Nombre de la organización',
    hint: 'Este es el nombre que ve la gente. Su clave interna, {slug}, no cambia: todo lo que ya apunta a esta organización sigue funcionando.',
    save: 'Guardar el nombre',
    failed: 'No se pudo guardar el nombre',
  },
  branchPanel: {
    loadFailed: 'No se pudo cargar',
    requestFailed: 'No se pudo completar',
    // "Área", not "departamento": the product's own distinction, and the
    // phrase Helpi and how-it-works both use — "un área dice dónde trabaja
    // alguien". "Departamento" in Argentina reads as a flat you live in.
    departments: 'Áreas',
    servicePoints: 'Puestos de atención',
    loading: 'Cargando…',
    none: 'Todavía no hay.',
    restore: 'Restaurar',
    archive: 'Archivar',
    newDepartment: 'Área nueva',
    departmentPlaceholder: 'Electrodomésticos',
    code: 'Código',
    stationCodePlaceholder: 'caja-2',
    name: 'Nombre',
    stationNamePlaceholder: 'Caja 2',
  },
  teamPanel: {
    loadFailed: 'No se pudo cargar',
    requestFailed: 'No se pudo completar',
    peopleLabel: 'Personas en {team}',
    people: 'Personas',
    nobodyToAdd: 'Todavía no hay a quién agregar.',
    savePeople: 'Guardar las personas',
    coverageLabel: 'Cobertura de {team}',
    coverage: 'Cobertura',
  },
  ownershipPanel: {
    heading: 'Titularidad',
    loadingPeople: 'Cargando las personas',
    handItTo: 'Entregársela a',
    choose: 'Elegí a alguien…',
    hint: 'Pasa a ser titular en el momento, y vos quedás como administrador: seguís en {organization} y conservás todos los permisos que tenés ahora. Después, solo esa persona va a poder transferirla.',
    transfer: 'Transferir la titularidad',
    question: '¿Le das a {person} la titularidad de {organization}?',
    confirm: 'Sí, transferirla',
    subject: 'Transferir la titularidad de {organization} a {person}',
    failed: 'No se pudo transferir la titularidad',
  },
  /**
   * VERBS, not states — the distinction English hides and Spanish cannot.
   * "Close" the action and "Closed" the state are the same word in English;
   * here they are "Cerrar" and "Cerrado", and keeping the two blocks separate
   * is what makes that expressible at all.
   */
  ticketTransition: {
    open: 'Reabrir',
    in_progress: 'Empezar a trabajarlo',
    resolved: 'Resolver',
    closed: 'Cerrar',
  },
  ticketDetail: {
    loading: 'Cargando el pedido',
    loadFailed: 'No se pudo cargar',
    signedOutTitle: 'No iniciaste sesión',
    signedOutBody: 'Iniciá sesión para ver este pedido.',
    signIn: 'Iniciar sesión',
    back: 'Pedidos',
    created: 'Se creó {when}',
    assigned: 'Asignado',
    unassigned: 'Sin asignar',
    changeStatus: 'Cambiar el estado',
    confirmAndClose: 'Confirmar que se resolvió y cerrar',
    commentFailed: 'No se pudo comentar',
    updateFailed: 'No se pudo actualizar',
    comments: 'Comentarios',
    noComments: 'Todavía no hay comentarios.',
    internalNote: 'Nota interna',
    you: 'Vos',
    addComment: 'Agregá un comentario',
    commentFormLabel: 'formulario de comentario',
    submitComment: 'Comentar',
    history: 'Historial',
  },
  ticketHistory: {
    created: 'Se creó',
    status_changed: 'Cambió el estado',
    assigned: 'Se asignó',
    comment_added: 'Se agregó un comentario',
  },
  ticketRouting: {
    heading: 'Equipo de soporte',
    notRouted: 'Todavía no está asignado a ningún equipo.',
    routedInvisible: 'Está asignado a un equipo que no podés ver.',
    routeTo: 'Asignar a',
    noTeam: 'Ningún equipo',
    save: 'Guardar',
    cleared: 'Se quitó la asignación.',
    routed: 'Asignado a {team}.',
    theTeam: 'el equipo',
    routeFailed: 'No se pudo asignar',
    noTeamsHint:
      'Todavía no hay equipos de soporte activos a los que asignarlo. Podés crear uno desde la pantalla de Organización.',
    scopeHint:
      'Un equipo que solo cubre ciertas sucursales puede tomar este pedido únicamente si se abrió en una de ellas.',
  },
  ai: {
    heading: 'Asistencia con IA',
    lead: 'Sugerencias para que revises. Nada de esto cambia el pedido, y nada se ejecuta hasta que lo pidas.',
    generate: 'Generar',
    regenerate: 'Volver a generar',
    actionLabel: '{action} {task}',
    failed: 'No se pudo generar la sugerencia',
    unavailable: 'La asistencia con IA no está disponible',
    taskSummary: 'Resumen',
    taskClassification: 'Categoría',
    taskPriority: 'Prioridad',
    taskReply: 'Borrador de respuesta',
    hintSummary: 'El hilo condensado a lo que necesitás antes de leerlo.',
    hintClassification:
      'Una categoría sugerida, con las palabras en que se basó.',
    hintPriority:
      'Una estimación de urgencia para comparar con la prioridad actual.',
    hintReply: 'Una primera respuesta para que revises, edites y mandes vos.',
    // The claim ADR 0009 governs. Translated with the same restraint: it says
    // no model is connected, and it must not read as if one were.
    noticeLocalLead: 'No hay ningún modelo de lenguaje conectado.',
    noticeLocalBody:
      ' Las respuestas salen de {model}, un proveedor determinista de palabras clave y plantillas que viene con el servicio para que esta función se pueda usar y probar de punta a punta. Tomá el texto como un marcador de posición, no como la opinión de un modelo.',
    noticeRemote:
      'Las respuestas salen de {provider} usando {model}. Cada sugerencia la revisás vos antes de que llegue a nadie.',
    pending: 'Preguntándole al proveedor…',
    notGenerated: 'Todavía no se generó.',
  },
  common: {
    somethingWentWrong: 'Algo salió mal',
  },
};
