# SPEC 01 — Prototipo navegable de Stockay a partir de las plantillas

> **Estado:** Aprobado
> **Depende de:** ninguno
> **Fecha:** 2026-12-19
> **Objetivo:** Unir las plantillas de `templates/` en un prototipo web navegable, idéntico a los diseños y con datos falsos, que se pueda abrir desde un teléfono en la red local para presentar la app.

## Por qué existe este spec

Las plantillas son exportaciones empaquetadas de la herramienta de diseño, con un runtime propio, fuentes e imágenes incrustadas. Cada una vive aislada y algunas son lienzos con varias pantallas lado a lado. Para enseñarle la app a alguien hace falta verla pantalla por pantalla en un teléfono y que los botones lleven a otras secciones. No se va a construir la app real todavía: se envuelven las plantillas sin reescribirlas para que la fidelidad visual sea total.

## Alcance

**Entra:**

- Copia automatizada de las 7 plantillas de pantalla a `prototype/screens/`, con un `<script>` de navegación inyectado. Los originales de `templates/` no se tocan.
- Aislamiento de pantallas: cada pantalla de un lienzo (Onboarding, Lessons, Quiz) se muestra sola y a pantalla completa.
- Ajuste al viewport: en el teléfono la pantalla ocupa todo el ancho, sin el bisel negro del diseño. En escritorio se ve centrada dentro del marco de teléfono original.
- Navegación entre pantallas según el mapa de este spec (botones, flechas `←`, barra inferior Learn / Portfolio / Market).
- Rutas con hash (`#login`, `#portfolio`...), así el botón o gesto "atrás" del teléfono funciona.
- Un icono de engrane añadido en el encabezado de Portfolio que lleva a Settings. Es el único cambio visual.
- Las interacciones que ya traen las plantillas siguen funcionando tal cual (vistas internas de Portfolio, pestañas Market/Watchlist, hoja de clima, interruptores y modo oscuro de Settings, hojas de compra/venta y favorito en Stock, selección de respuesta en la encuesta).
- Servir el prototipo en la red local con `npx serve` para abrirlo desde el teléfono en la misma WiFi.

**Fuera de alcance (para specs futuros):**

- Publicarlo en internet (GitHub Pages, Netlify, Vercel).
- Reescribir las pantallas en un framework (React, Vue) o en HTML/CSS limpio.
- Datos reales: API de mercado, backend, usuarios o autenticación.
- Interacciones nuevas que no estén ya en las plantillas (validar formularios, elegir respuestas del quiz, recorrer las 5 preguntas de la encuesta, etc.).
- Persistencia de cualquier tipo entre sesiones.
- PWA instalable o empaquetado nativo.
- Pantallas que no existen en las plantillas (por ejemplo, 0.3 de Onboarding o un Stock Dashboard que no sea MU).

## Modelo de datos

No hay datos de negocio nuevos: todos los datos son los de ejemplo que ya traen las plantillas. Lo único nuevo es el mapa de pantallas y rutas, que vive en `prototype/routes.js`.

```js
// prototype/routes.js
// Pantallas: id de ruta → archivo + frame del lienzo (data-screen-label) a mostrar.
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
  'portfolio':      { file: 'portfolio.html',  frame: null }, // pantalla única
  'market':         { file: 'market.html',     frame: null },
  'stock-mu':       { file: 'stock.html',      frame: null },
  'settings':       { file: 'settings.html',   frame: null },
};

// Enlaces: en qué pantalla, qué elemento (texto visible o selector) y a qué ruta va.
// 'back' = history.back().
export const LINKS = [
  { on: 'first-launch', match: { text: 'New investor' }, to: 'signup' },
  // ... resto según la tabla "Mapa de navegación"
];
```

Convenciones:

- La URL de cada pantalla es `screens/<archivo>#<id>` (por ejemplo, `screens/onboarding.html#login`).
- Los ids de ruta van en kebab-case, en inglés, como los textos de las plantillas.
- `match.text` compara contra el texto visible del elemento pulsado, sin espacios de sobra. `match.selector` se usa cuando no hay texto (`←`, `✕`, filas de listas).
- Archivos renombrados sin espacios: `Stockay 1.0 - Onboarding.html` → `onboarding.html`, `Lessons` → `lessons.html`, `Quiz` → `quiz.html`, `Portfolio Dashboard` → `portfolio.html`, `Market` → `market.html`, `Stock Dashboard` → `stock.html`, `Settings` → `settings.html`. `KayBubble` no se copia porque es un componente y no una pantalla.

### Mapa de navegación (propuesta para revisar)

| Pantalla | Elemento | Va a |
| --- | --- | --- |
| first-launch | "New investor" | signup |
| first-launch | "I have an account" | login |
| login | "Log in" (botón principal) | portfolio |
| login | Google / Meta / Apple | portfolio |
| login | "Create account" | signup |
| signup | "Create account" (botón principal) | survey-intro |
| signup | Google / Meta / Apple | survey-intro |
| signup | "Log in" | login |
| signup | `←` | atrás |
| survey-intro | "Yes, let's go" | survey |
| survey-intro | "Maybe later" | portfolio |
| survey-intro | `←` | atrás |
| survey | "Continue" | portfolio |
| survey | `←` | atrás |
| lessons | "Continue lesson ›" | lesson |
| lessons | Tarjeta "Investing 101" | lessons-map |
| lessons-map | Lección 4 "Start ▸" | lesson |
| lessons-map | `←` | atrás |
| lesson | "Next ›" | quiz-correct |
| lesson | "‹ Previous" | lessons-map |
| lesson | `←` | atrás |
| quiz-correct | "Continue ›" | quiz-wrong |
| quiz-wrong | "Continue ›" | quiz-results |
| quiz-results | "Continue ›" | lessons |
| quiz-results | "Retry quiz" | quiz-correct |
| quiz-* | `✕` | lessons |
| portfolio | Cualquier fila de "Your stocks" | stock-mu |
| portfolio | Engrane (nuevo) | settings |
| market | Fila de la Watchlist | stock-mu |
| stock-mu | `←` | atrás |
| settings | "Log out" | first-launch |
| Barra inferior (todas las que la tienen) | Learn / Portfolio / Market | lessons / portfolio / market |

Cualquier elemento que no esté en la tabla y no tenga interacción propia en la plantilla no hace nada al pulsarlo.

## Plan de implementación

1. [X] Crear `prototype/build.mjs` (Node, sin dependencias): copia las 7 plantillas de `templates/` a `prototype/screens/` con los nombres nuevos e inyecta `<script type="module" src="../proto.js"></script>` antes de `</body>`. Añadir `prototype/proto.js` vacío. Prueba manual: `node prototype/build.mjs` y luego abrir cualquier `screens/*.html`. Se ve igual que el original.
2. [X] Crear `prototype/index.html`, que redirige a `screens/onboarding.html#first-launch`. Crear `prototype/routes.js` con `SCREENS` completo y `LINKS` vacío. Prueba manual: `npx serve prototype` y abrir `/`. Llega a Onboarding.
3. [X] En `proto.js`: esperar a que el runtime de la plantilla termine de pintar (MutationObserver con `[data-screen-label]`) y, si la ruta tiene `frame`, mostrar solo ese frame y ocultar el resto del lienzo y sus títulos. Prueba manual: `onboarding.html#login` muestra únicamente Log in.
4. [X] En `proto.js`: ajuste al viewport. Si el ancho es ≤ 500 px, se quitan el bisel y el radio, y la pantalla se escala a todo el ancho. En escritorio, el frame se ve centrado con su marco. Prueba manual: modo responsive del navegador (393×852) y escritorio.
5. [X] En `proto.js`: listener de clics delegado en fase de captura (usando `composedPath()`) que busca la pantalla actual en `LINKS` y navega. Si la ruta destino está en el mismo archivo, solo cambia el hash. Si está en otro, cambia `location`. `'back'` llama a `history.back()`. Rellenar `LINKS` con el flujo de Onboarding. Prueba manual: recorrer first-launch → signup → survey-intro → survey.
6. [X] Rellenar `LINKS` con la barra inferior, Lessons y Quiz. Prueba manual: lessons → lessons-map → lesson → quiz-correct → quiz-wrong → quiz-results → lessons, y las pestañas de la barra.
7. [X] Rellenar `LINKS` con Portfolio, Market, Stock y Settings, e inyectar desde `proto.js` el engrane en el encabezado de Portfolio (solo cuando la ruta es `portfolio`). Prueba manual: portfolio → engrane → settings → "Log out" → first-launch, y market → watchlist → stock-mu → `←`.
8. [ ] Escribir en `README.md` cómo regenerar (`node prototype/build.mjs`), cómo servir (`npx serve prototype`) y cómo abrirlo desde el teléfono (dirección "On Your Network" que imprime `serve`, en la misma WiFi).

## Criterios de aceptación

- [ ] `node prototype/build.mjs` genera los 7 archivos de `prototype/screens/` y los archivos de `templates/` siguen intactos (`git status` no muestra cambios en `templates/`).
- [ ] Abrir `/` del servidor lleva a la pantalla 0.1 First launch.
- [ ] Cada id de `SCREENS` abierto por URL muestra exactamente una pantalla y ningún título de lienzo (como "0.1 · First launch 393×830").
- [ ] Comparadas lado a lado con la plantilla original, las 15 pantallas tienen los mismos textos, colores, fuentes e imágenes. La única diferencia es el engrane de Portfolio.
- [ ] Cada fila de la tabla "Mapa de navegación" lleva a la pantalla indicada.
- [ ] El botón o gesto "atrás" del teléfono vuelve a la pantalla anterior.
- [ ] En un teléfono real conectado a la misma WiFi, la app se ve a pantalla completa de ancho, sin bisel negro ni barras de desplazamiento horizontales.
- [ ] Las interacciones propias de las plantillas siguen funcionando: vistas de Portfolio, pestañas Market/Watchlist, interruptores y modo oscuro de Settings, hojas de compra/venta de Stock, selección de respuesta en la encuesta.
- [ ] La consola del navegador no muestra errores al recorrer el mapa completo.
- [ ] El prototipo funciona sin conexión a internet una vez servido en local.

## Decisiones

- **Sí:** reusar las plantillas empaquetadas tal cual y añadir una capa de navegación inyectada. Garantiza la fidelidad visual al 100 % sin reescribir nada.
- **No:** reescribir en React, Vue o HTML limpio. Es más trabajo y hay riesgo de diferencias visuales, y para una demo no aporta.
- **Sí:** `templates/` es la fuente de verdad, de solo lectura. `prototype/screens/` se regenera con `build.mjs`, así que si el diseño cambia basta con volver a exportar y regenerar.
- **Sí:** una pantalla a la vez a pantalla completa, aislando frames por `data-screen-label`.
- **No:** mostrar el lienzo con todas las pantallas lado a lado. En un teléfono no se entiende.
- **Sí:** rutas con hash. El "atrás" del teléfono funciona y no hace falta un servidor con reescritura de URLs.
- **Sí:** el mapa de navegación como datos en `routes.js`, separado de la lógica de `proto.js`. Se ajusta el flujo sin tocar código.
- **Sí:** mantener las interacciones que ya traen las plantillas. Vienen gratis y hacen la demo más realista.
- **No:** añadir interacciones nuevas. La demo es solo de navegación.
- **Sí:** engrane en el encabezado de Portfolio para llegar a Settings. Ninguna plantilla tiene ese acceso, y cambiar la barra inferior alteraría el diseño.
- **No:** cuarto ítem de Settings en la barra inferior.
- **Sí:** todas las filas de acciones (Portfolio y Watchlist) llevan al Stock Dashboard de MU, el único que existe en las plantillas.
- **Sí:** en Quiz, "Continue" pasa de correcta → incorrecta → resultados, para enseñar los tres estados en la demo.
- **Sí:** se conserva la barra de estado falsa "9:41" de las plantillas, para que se vea idéntico.
- **Sí:** `npx serve` para servir en la red local. Imprime la dirección de red para el teléfono.
- **No:** publicar en internet por ahora. Queda para otro spec.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El runtime del empaquetador se rompe al servir el archivo desde otra ruta o con el script inyectado | El script se inyecta como último elemento del `<body>` y no modifica el manifest. Si falla, se prueba cargando la plantilla en un `<iframe>` desde una página contenedora. |
| Los botones del sistema de diseño (`x-import`) se renderizan de forma que el texto no se detecta en el elemento pulsado | Se usa `event.composedPath()` y se compara el texto de cada ancestro. Si no basta, se usa `match.selector`. |
| Las interacciones propias de la plantilla (`row.go` en Watchlist) chocan con el enlace inyectado | El listener inyectado va en fase de captura y solo actúa en los elementos del mapa. Se verifica fila por fila en el paso 7. |
| Escalar la pantalla de 393×830 a otros tamaños deforma o recorta contenido | Se escala solo por ancho con `transform: scale` y se deja scroll vertical. Se prueba en el teléfono real. |
| Cada cambio de archivo recarga 0,7–1,5 MB | Aceptable en red local. Dentro de un mismo archivo solo cambia el hash, sin recarga. |

## Lo que **no** entra en este spec

- Publicación en internet.
- Reescritura en un framework o en HTML limpio.
- Datos reales, backend, autenticación o persistencia.
- Interacciones nuevas más allá de navegar.
- PWA o app nativa.
- Pantallas que no existen en las plantillas.

Cada una de esas, si llega, va en su propio spec.
