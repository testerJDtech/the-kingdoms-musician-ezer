import type { Messages } from './en';

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

/**
 * Español — PROVISIONAL DEMONSTRATION LANGUAGE.
 * Not an approved launch language. Machine-assisted draft by the prototype
 * author; must be reviewed by a qualified translator before any release.
 * Some keys are intentionally left untranslated to demonstrate fallback.
 */
const es: DeepPartial<Messages> = {
  app: {
    name: 'The Kingdom’s Musician Ezer',
    short: 'Ezer',
    tagline: 'Arraigados en la Escritura. Creciendo en destreza. Sirviendo con la música.',
    taglineNote: 'Lema provisional — pendiente de aprobación',
    prototype: 'Prototipo',
    prototypeNotice: 'Prototipo de la Fase 1. Las cuentas, descargas, funciones y estados sin conexión son simulados. El contenido de demostración está identificado.',
    skip: 'Saltar al contenido principal',
  },
  nav: {
    home: 'Inicio', songbook: 'Cancionero', setlists: 'Repertorios', academy: 'Academia de Música', academyShort: 'Academia',
    foundations: 'Fundamentos Espirituales', foundationsShort: 'Fundamentos', library: 'Mi Biblioteca', libraryShort: 'Biblioteca',
    toolkit: 'Herramientas musicales', downloads: 'Descargas', notifications: 'Novedades', account: 'Cuenta', settings: 'Configuración',
    workspaces: 'Espacios de trabajo', leader: 'Líder de alabanza', editor: 'Editor musical', author: 'Autor espiritual', admin: 'Administración',
    designReview: 'Revisión de diseño', more: 'Más', primary: 'Principal', secondary: 'Herramientas y cuenta', restricted: 'Espacios restringidos',
    menu: 'Menú', close: 'Cerrar',
  },
  common: {
    open: 'Abrir', back: 'Volver', save: 'Guardar', cancel: 'Cancelar', done: 'Listo', next: 'Siguiente', previous: 'Anterior', continue: 'Continuar',
    reset: 'Restablecer', search: 'Buscar', filters: 'Filtros', clear: 'Borrar', all: 'Todos', none: 'Ninguno', add: 'Añadir', remove: 'Quitar',
    moveUp: 'Subir', moveDown: 'Bajar', play: 'Reproducir', stop: 'Detener', favourite: 'Favorito', unfavourite: 'Quitar de favoritos',
    download: 'Descargar', downloaded: 'Disponible sin conexión', viewAll: 'Ver todo', simulated: 'Simulado', demo: 'Demostración',
    future: 'Fase futura', comingLater: 'Previsto para una fase posterior', minutes: '{n} min', version: 'Versión {n}', updated: 'Actualizado {date}',
    by: 'por {name}', yes: 'Sí', no: 'No', language: 'Idioma', show: 'Mostrar', hide: 'Ocultar', edit: 'Editar', new: 'Nuevo', create: 'Crear',
    publish: 'Publicar', preview: 'Vista previa', status: 'Estado', of: '{a} de {b}', loading: 'Cargando…', retry: 'Reintentar',
  },
  pillars: {
    spiritual: 'Crecimiento espiritual', spiritualDesc: 'Comprensión bíblica del corazón y el servicio del músico.',
    education: 'Educación musical', educationDesc: 'Aprendizaje estructurado, referencia y práctica para todos los niveles.',
    practice: 'Preparación y ejecución', practiceDesc: 'Canciones, repertorios y herramientas para ensayar y tocar en vivo.',
  },
  onboarding: {
    title: 'Bienvenida', step: 'Paso {n} de {total}',
    languageTitle: 'Elige tu idioma', languageHelp: 'El idioma de la interfaz. Puedes cambiarlo en cualquier momento en Configuración.',
    welcomeTitle: 'Un compañero para músicos con propósito espiritual', welcomeBody: 'Tres pilares igualmente importantes guían toda la aplicación.',
    bibleTitle: 'Preferencias de la Escritura', bibleHelp: 'Los estudios citan la Escritura en el idioma y la traducción que elijas.',
    scriptureLanguage: 'Idioma de la Escritura', translation: 'Traducción de la Biblia',
    bibleNotice: 'La Fase 1 solo muestra referencias bíblicas. El texto con licencia se integrará más adelante.',
    instrumentsTitle: 'Tus instrumentos', instrumentsHelp: 'Selecciona todos los instrumentos que tocas y elige el principal.',
    primary: 'Principal', makePrimary: 'Hacer principal',
    levelTitle: 'Experiencia con cada instrumento', levelHelp: 'Quizá seas avanzado en piano pero principiante en bajo: indícalo para cada uno.',
    prefsTitle: 'Preferencias musicales', notation: 'Notación de acordes', voicing: 'Voicing de piano predeterminado', appearance: 'Apariencia', approach: 'Forma de aprendizaje preferida',
    accountTitle: '¿Guardar tu progreso?', accountBody: 'Una cuenta conserva tus instrumentos, favoritos, repertorios y progreso en todos tus dispositivos. Explorar el contenido publicado nunca la requiere.',
    createAccount: 'Crear cuenta (simulado)', signIn: 'Iniciar sesión (simulado)', guest: 'Continuar como invitado',
    finishTitle: 'Tu espacio de trabajo está listo', finish: 'Ir a mi espacio de trabajo', skipAll: 'Omitir configuración',
  },
  landing: { createAccount: 'Crear cuenta', signIn: 'Iniciar sesión', skip: 'Omitir por ahora', prototypeOnly: 'Solo prototipo' },
  signin: { title: 'Bienvenido de nuevo', submit: 'Iniciar sesión', newHere: '¿Eres nuevo?' },
  instruments: { piano: 'Piano y teclado', guitar: 'Guitarra', bass: 'Bajo eléctrico', pianoShort: 'Piano', guitarShort: 'Guitarra', bassShort: 'Bajo' },
  levels: { 'complete-beginner': 'Principiante absoluto', beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
  difficulty: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
  approach: { structured: 'Cursos estructurados', reference: 'Primero la referencia', practical: 'Ejercicios prácticos', mixed: 'Un poco de todo' },
  theme: { dark: 'Oscuro', light: 'Claro', system: 'Sistema' },
  notation: { standard: 'Cifrado americano', jazz: 'Símbolos de jazz (Δ, –, ø)', nashville: 'Números Nashville', both: 'Acordes + números' },
  voicing: { basic: 'Básico (recomendado)', advanced: 'Avanzado' },
  home: {
    greeting: 'Hola, {name}', greetingGuest: 'Bienvenido, músico', morning: 'mañana', afternoon: 'tarde', evening: 'noche',
    playing: 'Tocando hoy', nextService: 'Próximo servicio', prepare: 'Preparar este repertorio', continueLearning: 'Continuar aprendiendo',
    recent: 'Vistos recientemente', favourites: 'Canciones favoritas', study: 'Estudio destacado', offline: 'Preparación sin conexión', tools: 'Herramientas',
    guestBenefit: 'Crea una cuenta para guardar instrumentos, favoritos, repertorios y progreso.', guestCta: 'Crear cuenta (simulado)',
    noRecent: 'Las canciones que abras aparecerán aquí.', noFavourites: 'Toca la estrella de cualquier canción para guardarla aquí.', changed: 'Cambió desde tu última visita',
  },
  songbook: {
    title: 'Cancionero', subtitle: 'Canciones del Reino, arreglos y guía por instrumento.',
    searchPlaceholder: 'Buscar por título, número o primera línea', results: '{n} canciones', noResults: 'Ninguna canción coincide con tu búsqueda.',
    noResultsHelp: 'Prueba con un número (p. ej. 359), un título más corto o borra los filtros.',
    key: 'Tonalidad', category: 'Categoría', topic: 'Tema', difficulty: 'Dificultad', style: 'Estilo de arreglo', instrument: 'Recursos por instrumento',
    offline: 'Disponible sin conexión', additional: 'Canciones adicionales de la iglesia', source: 'Cancionero original', demo: 'Canciones de demostración',
    chartAvailable: 'Cifrado', learn: 'Aprender', moreActions: 'Más acciones: {title}', metadataOnly: 'Solo metadatos', arrangements: '{n} arreglos', arrangementOne: '1 arreglo', layoutList: 'Lista', layoutTable: 'Tabla', layoutGrouped: 'Por sección',
    number: 'N.º', titleCol: 'Título', firstLine: 'Primera línea',
  },
  song: {
    originalKey: 'Tonalidad original', performanceKey: 'Tonalidad de ejecución', arrangement: 'Arreglo', arrangements: 'Arreglos',
    difficulty: 'Dificultad del arreglo', instrument: 'Instrumento', notation: 'Notación', voicing: 'Voicing', capo: 'Cejilla',
    tempo: 'Tempo', time: 'Compás', transpose: 'Transportar', down: 'Bajar un semitono', up: 'Subir un semitono', resetKey: 'Volver a la tonalidad original',
    resetOfficial: 'Volver a la tonalidad oficial', officialKey: 'Tonalidad oficial del servicio', practiceKeyWarning: 'La tonalidad de práctica {key} difiere de la tonalidad oficial {official}.',
    performance: 'Modo de ejecución', addToSetlist: 'Añadir al repertorio', source: 'Fuente y atribución', related: 'Lecciones relacionadas',
    sheetMusic: 'Partitura', view: 'Vista', lyricsChords: 'Letra y acordes', chordsOnly: 'Solo acordes', chordsInSong: 'Acordes de esta canción',
    tapChord: 'Toca cualquier acorde para ver notas, diagramas y lecciones.', capoNone: 'Sin cejilla', capoShapes: 'Cejilla {n}: formas de {shape} (suena en {key})',
    notTranscribed: 'Cifrado aún no disponible', notTranscribedBody: 'Esta entrada del cancionero solo tiene metadatos verificados. La letra y los acordes se añadirán tras la transcripción, la revisión musical y la autorización de derechos.',
    languageFallback: 'Algunas líneas no están disponibles en tu idioma y se muestran en inglés.',
    lyricLanguage: 'Idioma de la letra', keyChange: 'Cambio de tonalidad a {key}', repeat: '×{n}', instrumental: 'Instrumental', saved: 'Tus preferencias guardadas para esta canción',
    supports: 'Pensado para', review: 'Estado de revisión', provenance: 'Procedencia', version: 'Versión del arreglo',
  },
  section: {
    intro: 'Intro', verse: 'Estrofa', 'pre-chorus': 'Pre-coro', chorus: 'Coro', refrain: 'Estribillo', bridge: 'Puente', instrumental: 'Instrumental',
    leader: 'Líder', response: 'Congregación', tag: 'Tag', coda: 'Coda', ending: 'Final', interlude: 'Interludio',
  },
  chord: {
    explorer: 'Explorador de acordes', quality: 'Calidad', notes: 'Notas', formula: 'Fórmula', voicings: 'Voicings', shapes: 'Posiciones',
    bassGuide: 'Guía para bajo', listen: 'Escuchar', lessons: 'Aprender más', backToSong: 'Volver a la canción', omitted: 'No se toca',
    noShape: 'Aún no hay una posición de guitarra validada. Un editor musical la añadirá.', bassOmitted: 'No hay una posición validada con {bass} en el bajo. Toca {chord}; el bajista cubre {bass}.',
    root: 'Fundamental', bassNote: 'Nota del bajo', fingering: 'Digitación sugerida', leftHand: 'Mano izquierda', rightHand: 'Mano derecha',
    generated: 'Guía de práctica generada', inKey: 'En {key}: {number}',
  },
  setlists: {
    title: 'Repertorios', subtitle: 'Repertorios oficiales de la iglesia y tus propios repertorios de ensayo.', official: 'Repertorios oficiales', personal: 'Mis repertorios',
    upcoming: 'Próximos', archived: 'Archivados', drafts: 'Borradores', leader: 'Líder de alabanza', songs: '{n} canciones', newPersonal: 'Nuevo repertorio personal',
    officialBadge: 'Oficial', personalBadge: 'Personal', changed: 'Actualizado a la versión {n}', whatChanged: 'Qué cambió',
    downloadAll: 'Descargar repertorio', rehearsal: 'Ensayo', instructions: 'Indicaciones', transition: 'Transición', myNotes: 'Mis notas',
    notesPlaceholder: 'Notas privadas de ensayo (solo tú las ves)', start: 'Iniciar ejecución', readOnly: 'Solo los líderes de alabanza pueden cambiar los repertorios oficiales.',
    emptyPersonal: 'Aún no tienes repertorios personales.', emptyPersonalHelp: 'Crea uno para practicar canciones en tus propias tonalidades.',
    signInForPersonal: 'Los repertorios personales requieren una cuenta.', addSong: 'Añadir canción', rename: 'Renombrar', delete: 'Eliminar repertorio', namePlaceholder: 'Nombre del repertorio',
    item: 'Canción {n}',
  },
  performance: {
    title: 'Ejecución', exit: 'Salir', chordSize: 'Tamaño de acordes', lyricSize: 'Tamaño de letra', autoscroll: 'Desplazamiento automático', speed: 'Velocidad',
    contrast: 'Alto contraste', position: 'Canción {a} de {b}', sections: 'Secciones', nextSong: 'Siguiente canción', prevSong: 'Canción anterior',
    controls: 'Controles', hideControls: 'Ocultar controles', wakeLock: 'Mantener pantalla encendida (futuro)', pedal: 'Pedal (futuro)',
  },
  academy: {
    title: 'Academia de Música', subtitle: 'Cursos estructurados, una biblioteca de referencia gratuita y ejercicios prácticos.',
    structured: 'Aprendizaje estructurado', reference: 'Biblioteca de referencia', practical: 'Desarrollo práctico', courses: 'Cursos',
    pathways: 'Rutas por instrumento', lessons: '{n} lecciones', available: 'Disponible', outline: 'Esquema', objectives: 'Aprenderás a',
    prerequisites: 'Antes de empezar', related: 'Lecciones relacionadas', markComplete: 'Marcar como completada', completed: 'Completada',
    check: 'Comprueba lo aprendido', correct: 'Correcto', incorrect: 'No del todo', tryQuiz: 'Hacer el cuestionario', tryExercise: 'Probar el ejercicio',
    progress: 'Progreso', quiz: 'Cuestionario', exercise: 'Ejercicio', earTraining: 'Entrenamiento auditivo', practiceStudio: 'Estudio de práctica',
    score: 'Obtuviste {a} de {b}', restart: 'Reiniciar', inSong: 'En una canción', notReviewed: 'Pendiente de revisión del editor musical',
    contentLanguage: 'Esta lección aún no está disponible en tu idioma y se muestra en inglés.',
  },
  foundations: {
    title: 'Fundamentos Espirituales', subtitle: 'Estudios bíblicos sobre el corazón, la conducta y las responsabilidades del músico.',
    topics: 'Temas', studies: 'Estudios', awaiting: 'Pendiente de redacción del autor', awaitingReview: 'Pendiente de revisión',
    context: 'Contexto bíblico', historical: 'Contexto histórico', principle: 'Principio espiritual', conviction: 'Convicción personal',
    application: 'Aplicación práctica', reflection: 'Preguntas de reflexión', related: 'Pasajes relacionados', scripture: 'Escritura',
    scripturePlaceholder: 'El texto autorizado de {translation} aparecerá aquí cuando se integre una fuente bíblica con licencia. Este prototipo no reproduce texto bíblico.',
    authorship: 'Todas las explicaciones, convicciones y aplicaciones las escribe el autor espiritual de la iglesia. Nada en esta sección es generado.',
    bookmark: 'Marcar', bookmarked: 'Marcado', outlineOnly: 'Esquema de estudio',
  },
  library: {
    title: 'Mi Biblioteca', subtitle: 'Tus favoritos, repertorios, progreso y descargas.', favourites: 'Canciones favoritas', setlists: 'Repertorios personales',
    bookmarks: 'Marcadores', progress: 'Progreso de aprendizaje', recent: 'Vistos recientemente', downloads: 'Descargas', songPrefs: 'Preferencias guardadas por canción',
    practice: 'Historial de práctica', guest: 'Estás navegando como invitado. Los elementos se guardan solo en este dispositivo y se perderán si se borran los datos del navegador.',
    empty: 'Aún no hay nada aquí.',
  },
  offline: {
    online: 'En línea', offline: 'Sin conexión', available: 'Disponible sin conexión', notDownloaded: 'No descargado', downloading: 'Descargando',
    update: 'Actualización disponible', syncPending: 'Sincronización pendiente', syncFailed: 'Error de sincronización', restricted: 'Descarga restringida',
    simulateOffline: 'Simular sin conexión', storage: 'Almacenamiento usado', removeAll: 'Eliminar todas las descargas', olderVersion: 'Usas la versión {a}. La versión {b} está disponible.',
    performanceHold: 'Hay una actualización. No se aplicará durante la ejecución.', restrictedWhy: 'No se ha concedido permiso de descarga para este contenido.',
  },
  roles: {
    guest: 'Invitado', musician: 'Músico', leader: 'Líder de alabanza', editor: 'Editor musical', author: 'Autor espiritual', admin: 'Administrador',
    switcher: 'Selector de funciones del prototipo', switcherNote: 'Funciones simuladas solo para revisión. No es seguridad: la autorización real se aplicará en el servidor.',
  },
  status: { draft: 'Borrador', 'in-review': 'En revisión', approved: 'Aprobado', published: 'Publicado', archived: 'Archivado', outline: 'Esquema' },
  settings: {
    title: 'Configuración', appearance: 'Apariencia', performanceAppearance: 'Apariencia del modo de ejecución', interfaceLanguage: 'Idioma de la interfaz',
    lyricLanguage: 'Idioma de las letras', contentLanguage: 'Idioma del contenido educativo', scripture: 'Escritura', instruments: 'Instrumentos y experiencia',
    notifications: 'Notificaciones', notifSetlists: 'Repertorios oficiales publicados o actualizados', notifArrangements: 'Nuevos arreglos', notifContent: 'Nuevas lecciones y estudios',
    notifDownloads: 'Actualizaciones del contenido descargado', resetPrototype: 'Restablecer datos del prototipo', resetHelp: 'Borra todas las preferencias del prototipo guardadas localmente.',
    provisional: 'Idioma provisional de demostración — no es un idioma de lanzamiento aprobado.', pseudo: 'Pseudo-idioma (prueba de etiquetas largas)',
  },
  account: {
    title: 'Cuenta', signedInAs: 'Sesión iniciada como {name} (simulado)', signOut: 'Cerrar sesión', signIn: 'Iniciar sesión', create: 'Crear cuenta',
    email: 'Correo electrónico', password: 'Contraseña', name: 'Nombre visible', simulated: 'Ningún dato sale de este dispositivo. La autenticación es simulada en la Fase 1.',
    benefits: 'Con una cuenta puedes guardar perfiles de instrumentos, favoritos, repertorios personales, progreso y configuraciones de canciones.',
  },
  errors: { notFound: 'Página no encontrada', notFoundBody: 'La página que buscas no existe en este prototipo.', songMissing: 'Canción no encontrada.', generic: 'Algo salió mal.' },
  // 'toolkit' and 'workspace' intentionally untranslated: demonstrates English fallback.
};

export default es;
