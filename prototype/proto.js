// Capa de navegación del prototipo. Se inyecta en cada pantalla con build.mjs.
import { SCREENS, LINKS } from './routes.js';

// Los cambios visuales se hacen con atributos data-proto-* y una hoja de estilos
// propia con !important, para que los re-renderizados de la plantilla no los pisen.
const STYLE_ID = 'proto-style';
const MOBILE = window.matchMedia('(max-width: 500px)');

let isolatedFrame = null;
let fittedDevice = null;
let fitCss = '';

// Id de la ruta actual a partir del hash (#login → 'login').
function currentRoute() {
  return decodeURIComponent(location.hash.slice(1));
}

// El runtime de la plantilla reemplaza el documento al desempaquetarse, así que
// la hoja de estilos se vuelve a crear si desaparece.
function ensureStyle() {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    (document.head || document.documentElement).appendChild(style);
  }
  const css = '[data-proto-hidden]{display:none!important}\n' + fitCss;
  if (style.textContent !== css) style.textContent = css;
}

function clearMarks(name) {
  for (const el of document.querySelectorAll('[' + name + ']')) el.removeAttribute(name);
}

// ── Aislamiento ───────────────────────────────────────────────────────
// Deja visible solo el frame: en cada nivel, desde el frame hasta <body>,
// se ocultan los hermanos (el resto del lienzo, los títulos y las otras pantallas).
function isolate(frame) {
  clearMarks('data-proto-hidden');
  if (!frame) return;
  for (let el = frame; el && el !== document.body; el = el.parentElement) {
    for (const sibling of el.parentElement.children) {
      if (sibling === el) continue;
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sibling.tagName)) continue;
      sibling.setAttribute('data-proto-hidden', '');
    }
  }
}

// ── Ajuste al viewport ────────────────────────────────────────────────
// Teléfono (≤ 500 px): sin bisel ni radio y escalado a todo el ancho.
// Escritorio: el marco de teléfono original, centrado.

// El "teléfono" es el elemento con el marco: el frame aislado o, en las
// plantillas de pantalla única, el primer elemento con el radio del bisel.
function findDevice(frame) {
  if (frame) return frame;
  return [...document.querySelectorAll('[style]')].find((el) => el.style.borderRadius === '44px') || null;
}

function fit(device) {
  clearMarks('data-proto-device');
  clearMarks('data-proto-chain');
  clearMarks('data-proto-top');
  fitCss = '';
  ensureStyle();

  // Contenedores de maquetación entre el teléfono y la raíz del runtime; el más externo es "top".
  const chain = [];
  for (let el = device.parentElement; el && !el.matches('body, #dc-root, .sc-host'); el = el.parentElement) {
    chain.push(el);
  }
  const top = chain[chain.length - 1];
  device.setAttribute('data-proto-device', '');
  for (const el of chain) el.setAttribute('data-proto-chain', '');
  if (top) top.setAttribute('data-proto-top', '');

  if (!MOBILE.matches) {
    fitCss = `[data-proto-top]{display:flex!important;justify-content:center!important;align-items:flex-start!important;
  padding:36px 16px!important;gap:0!important;width:auto!important;min-height:100vh!important;box-sizing:border-box!important}`;
    ensureStyle();
    return;
  }

  // Primero se quita el bisel para medir el ancho real de la pantalla.
  fitCss = `html,body{overflow-x:hidden!important}
[data-proto-chain]{padding:0!important;gap:0!important;min-height:0!important}
[data-proto-device]{border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;flex:none!important}
[data-proto-top]{display:block!important}`;
  ensureStyle();

  // Se escala solo por ancho. Si la pantalla tiene scroll interno, ocupa justo
  // el alto visible; si no, conserva al menos su alto de diseño y la página hace scroll.
  const scale = window.innerWidth / device.offsetWidth;
  const visible = window.innerHeight / scale;
  const height = device.querySelector('[data-scroll]') ? visible : Math.max(device.offsetHeight, visible);
  fitCss += `
[data-proto-device]{height:${height}px!important;transform-origin:top left!important;transform:scale(${scale})!important}
[data-proto-top]{display:block!important;width:100%!important;height:${height * scale}px!important;overflow:hidden!important}`;
  ensureStyle();
}

// ── Aplicar ───────────────────────────────────────────────────────────
// Busca el frame de la ruta actual, lo aísla y lo ajusta al viewport.
// Devuelve false si la plantilla aún no lo ha pintado.
function apply(force = false) {
  ensureStyle();
  const screen = SCREENS[currentRoute()];
  let frame = null;
  if (screen && screen.frame) {
    frame = [...document.querySelectorAll('[data-screen-label]')]
      .find((el) => el.getAttribute('data-screen-label') === screen.frame);
    if (!frame) return false;
  }
  const device = findDevice(frame);
  if (!device) return false;
  if (!force && device === fittedDevice && device.isConnected && frame === isolatedFrame) return true;

  isolate(frame);
  isolatedFrame = frame;
  fit(device);
  fittedDevice = device;
  return true;
}

// ── Navegación ────────────────────────────────────────────────────────
// Texto visible de un elemento: sus textos sueltos unidos por un espacio, sin espacios de sobra.
function textOf(el) {
  const parts = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const t = node.nodeValue.replace(/\s+/g, ' ').trim();
    if (t) parts.push(t);
  }
  return parts.join(' ');
}

// Compara contra el texto visible. Se admite un icono de un carácter delante
// ("G Google", "f Meta"), que es como vienen los botones sociales de las plantillas.
function matchesText(el, text) {
  const t = textOf(el);
  if (t === text) return true;
  const space = t.indexOf(' ');
  return space > 0 && [...t.slice(0, space)].length === 1 && t.slice(space + 1) === text;
}

function matches(el, match) {
  if (match.selector) return el.matches(match.selector);
  if (match.text != null) return matchesText(el, match.text);
  return false;
}

function navigate(to) {
  if (to === 'back') {
    history.back();
    return;
  }
  const screen = SCREENS[to];
  if (!screen) {
    console.warn('[proto] ruta desconocida:', to);
    return;
  }
  const here = SCREENS[currentRoute()];
  if (here && here.file === screen.file) {
    location.hash = to; // mismo archivo: solo cambia el hash, sin recarga
  } else {
    location.href = screen.file + '#' + to;
  }
}

// Listener delegado en fase de captura: se recorre composedPath() desde el elemento
// pulsado hacia afuera y se usa el primer enlace del mapa que coincida.
document.addEventListener('click', (event) => {
  const route = currentRoute();
  // Un enlace a la pantalla actual no haría nada: se deja pasar el clic a la plantilla
  // (por ejemplo, la pestaña "Market" del selector Market/Watchlist).
  const links = LINKS.filter((link) => link.on === route && link.to !== route);
  for (const el of event.composedPath()) {
    if (!(el instanceof Element)) continue;
    if (el === document.body) break;
    const link = links.find((l) => matches(el, l.match));
    if (link) {
      event.preventDefault();
      event.stopPropagation();
      navigate(link.to);
      return;
    }
  }
  // Los enlaces vacíos de las plantillas (href="#") borrarían la ruta del hash.
  const anchor = event.target instanceof Element && event.target.closest('a[href="#"]');
  if (anchor) event.preventDefault();
}, true);

// El runtime de la plantilla desempaqueta y reemplaza el documento de forma asíncrona,
// así que se observa el documento entero y se reaplica cuando algo cambia.
let pending = false;
const observer = new MutationObserver(() => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    apply();
  });
});
observer.observe(document, { childList: true, subtree: true });

window.addEventListener('hashchange', () => apply(true));
window.addEventListener('resize', () => apply(true));

apply();
