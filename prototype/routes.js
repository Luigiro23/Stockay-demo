// Mapa del prototipo: pantallas y enlaces. Solo datos, la lógica vive en proto.js.

// Pantallas: id de ruta → archivo + frame del lienzo (data-screen-label) a mostrar.
// frame: null = la plantilla es una pantalla única.
export const SCREENS = {
  'first-launch':   { file: 'onboarding.html', frame: '0.1 First launch' },
  'login':          { file: 'onboarding.html', frame: '0.0 Log in' },
  'signup':         { file: 'onboarding.html', frame: '0.2 New investor' },
  'survey-intro':   { file: 'onboarding.html', frame: '0.4 Getting to know you' },
  'survey':         { file: 'onboarding.html', frame: '0.5 Survey' },
  'lessons':        { file: 'lessons.html',    frame: '2.1 Lessons dashboard' },
  'lessons-map':    { file: 'lessons.html',    frame: '2.2.1 Lessons map' },
  'lesson':         { file: 'lessons.html',    frame: '2.2.2 Lesson in progress' },
  'quiz-correct':   { file: 'quiz.html',       frame: '2.3a Quiz — correct' },
  'quiz-wrong':     { file: 'quiz.html',       frame: '2.3b Quiz — wrong' },
  'quiz-results':   { file: 'quiz.html',       frame: '2.3c Quiz results' },
  'portfolio':      { file: 'portfolio.html',  frame: null },
  'market':         { file: 'market.html',     frame: null },
  'stock-mu':       { file: 'stock.html',      frame: null },
  'settings':       { file: 'settings.html',   frame: null },
};

// Enlaces: en qué pantalla (on), qué elemento (match.text o match.selector) y a qué ruta va (to).
// to: 'back' = history.back().
// Pantallas que muestran la barra inferior Learn / Portfolio / Market.
const TAB_BAR_SCREENS = [
  'lessons', 'lessons-map', 'lesson',
  'quiz-correct', 'quiz-wrong', 'quiz-results',
  'portfolio', 'market', 'stock-mu',
];

export const LINKS = [
  // Onboarding
  { on: 'first-launch', match: { text: 'New investor' },      to: 'signup' },
  { on: 'first-launch', match: { text: 'I have an account' }, to: 'login' },

  { on: 'login',        match: { text: 'Log in' },            to: 'portfolio' },
  { on: 'login',        match: { text: 'Google' },            to: 'portfolio' },
  { on: 'login',        match: { text: 'Meta' },              to: 'portfolio' },
  { on: 'login',        match: { text: 'Apple' },             to: 'portfolio' },
  { on: 'login',        match: { text: 'Create account' },    to: 'signup' },

  { on: 'signup',       match: { text: 'Create account' },    to: 'survey-intro' },
  { on: 'signup',       match: { text: 'Google' },            to: 'survey-intro' },
  { on: 'signup',       match: { text: 'Meta' },              to: 'survey-intro' },
  { on: 'signup',       match: { text: 'Apple' },             to: 'survey-intro' },
  { on: 'signup',       match: { text: 'Log in' },            to: 'login' },
  { on: 'signup',       match: { text: '←' },                 to: 'back' },

  { on: 'survey-intro', match: { text: "Yes, let's go" },     to: 'survey' },
  { on: 'survey-intro', match: { text: 'Maybe later' },       to: 'portfolio' },
  { on: 'survey-intro', match: { text: '←' },                 to: 'back' },

  { on: 'survey',       match: { text: 'Continue' },          to: 'portfolio' },
  { on: 'survey',       match: { text: '←' },                 to: 'back' },

  // Lessons
  { on: 'lessons',      match: { text: 'Continue lesson ›' }, to: 'lesson' },
  { on: 'lessons',      match: { text: 'Unit 2 In progress Investing 101 3 / 9 lessons done ›' }, to: 'lessons-map' }, // tarjeta "Investing 101"

  { on: 'lessons-map',  match: { text: 'Start ▸' },           to: 'lesson' },
  { on: 'lessons-map',  match: { text: '←' },                 to: 'back' },

  { on: 'lesson',       match: { text: 'Next ›' },            to: 'quiz-correct' },
  { on: 'lesson',       match: { text: '‹ Previous' },        to: 'lessons-map' },
  { on: 'lesson',       match: { text: '←' },                 to: 'back' },

  // Quiz
  { on: 'quiz-correct', match: { text: 'Continue ›' },        to: 'quiz-wrong' },
  { on: 'quiz-wrong',   match: { text: 'Continue ›' },        to: 'quiz-results' },
  { on: 'quiz-results', match: { text: 'Continue ›' },        to: 'lessons' },
  { on: 'quiz-results', match: { text: 'Retry quiz' },        to: 'quiz-correct' },
  { on: 'quiz-correct', match: { text: '✕' },                 to: 'lessons' },
  { on: 'quiz-wrong',   match: { text: '✕' },                 to: 'lessons' },
  { on: 'quiz-results', match: { text: '✕' },                 to: 'lessons' },

  // Portfolio, Market, Stock y Settings.
  // Las filas y el engrane no tienen texto propio: se identifican por su nodo de plantilla
  // (data-dc-tpl), acotado a la vista donde aparecen. Si se re-exporta el diseño, revisar.
  { on: 'portfolio',    match: { selector: '[data-screen-label="Portfolio — dashboard"] [data-dc-tpl="40"]' }, to: 'stock-mu' }, // filas de "Your stocks"
  { on: 'portfolio',    match: { selector: '[data-screen-label="Portfolio — dashboard"] [data-dc-tpl="19"]' }, to: 'settings' }, // engrane del encabezado
  { on: 'market',       match: { selector: '[data-screen-label="Watchlist tab"] [data-dc-tpl="201"]' },        to: 'stock-mu' }, // filas de la Watchlist
  { on: 'stock-mu',     match: { text: '←' },                 to: 'back' },
  { on: 'settings',     match: { text: 'Log out' },           to: 'first-launch' },

  // Barra inferior: Learn / Portfolio / Market en todas las pantallas que la tienen.
  ...TAB_BAR_SCREENS.flatMap((on) => [
    { on, match: { text: 'Learn' },     to: 'lessons' },
    { on, match: { text: 'Portfolio' }, to: 'portfolio' },
    { on, match: { text: 'Market' },    to: 'market' },
  ]),
];
