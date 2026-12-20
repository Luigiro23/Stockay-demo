// Capa de navegación del prototipo. Se inyecta en cada pantalla con build.mjs.
import { SCREENS } from './routes.js';

const HIDDEN = 'data-proto-hidden';

// Id de la ruta actual a partir del hash (#login → 'login').
function currentRoute() {
  return decodeURIComponent(location.hash.slice(1));
}

// Muestra todos los elementos que se ocultaron en un aislamiento anterior.
function restore() {
  for (const el of document.querySelectorAll('[' + HIDDEN + ']')) {
    el.style.removeProperty('display');
    el.removeAttribute(HIDDEN);
  }
}

function hide(el) {
  if (el.hasAttribute(HIDDEN)) return;
  el.setAttribute(HIDDEN, '');
  el.style.setProperty('display', 'none', 'important');
}

// Deja visible solo el frame: en cada nivel, desde el frame hasta <body>,
// se ocultan los hermanos (el resto del lienzo, los títulos y las otras pantallas).
function isolate(frame) {
  restore();
  for (let el = frame; el && el !== document.body; el = el.parentElement) {
    for (const sibling of el.parentElement.children) {
      if (sibling === el) continue;
      if (/^(SCRIPT|STYLE|LINK|TEMPLATE)$/.test(sibling.tagName)) continue;
      hide(sibling);
    }
  }
}

let isolatedFrame = null;

// Busca el frame de la ruta actual y lo aísla. Devuelve false si aún no está pintado.
function apply() {
  const screen = SCREENS[currentRoute()];
  if (!screen || !screen.frame) {
    if (isolatedFrame) restore();
    isolatedFrame = null;
    return true;
  }
  const frame = [...document.querySelectorAll('[data-screen-label]')]
    .find((el) => el.getAttribute('data-screen-label') === screen.frame);
  if (!frame) return false;
  if (frame !== isolatedFrame || !frame.isConnected) {
    isolate(frame);
    isolatedFrame = frame;
  }
  return true;
}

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

window.addEventListener('hashchange', () => {
  isolatedFrame = null;
  apply();
});

apply();
