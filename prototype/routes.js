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
];
