// Genera prototype/screens/ a partir de las plantillas de templates/.
// Uso: node prototype/build.mjs
// templates/ es de solo lectura: aquí solo se lee de ahí.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';

const here = dirname(fileURLToPath(import.meta.url));
const templatesDir = join(here, '..', 'templates');
const screensDir = join(here, 'screens');

// Plantilla original → nombre sin espacios. KayBubble no se copia (es un componente).
const FILES = {
  'Stockay 1.0 - Onboarding.html': 'onboarding.html',
  'Stockay 1.0 - Lessons.html': 'lessons.html',
  'Stockay 1.0 - Quiz.html': 'quiz.html',
  'Stockay 1.0 - Portfolio Dashboard.html': 'portfolio.html',
  'Stockay 1.0 - Market.html': 'market.html',
  'Stockay 1.0 - Stock Dashboard.html': 'stock.html',
  'Stockay 1.0 - Settings.html': 'settings.html',
};

const INJECT = '<script type="module" src="../proto.js"></script>\n';

// Los componentes empaquetados (p. ej. KayBubble.dc.html) traen <link> a los
// tokens del design system (_ds/.../tokens/*.css) que el exportador no incluyó:
// en el navegador dan 404. La página exterior ya trae esos tokens y las
// @font-face en línea, así que basta con quitar esos <link>.
const DS_LINK = /[ \t]*<link rel="stylesheet" href="_ds\/[^"]*\/tokens\/[^"]*\.css">\r?\n?/g;

function stripDsLinks(html) {
  const open = '<script type="__bundler/manifest">';
  const start = html.indexOf(open);
  if (start === -1) return { html, removed: 0 };
  const from = start + open.length;
  const end = html.indexOf('</script>', from);
  const manifest = JSON.parse(html.slice(from, end));
  let removed = 0;
  for (const entry of Object.values(manifest)) {
    if (entry.mime !== 'text/html') continue;
    const raw = Buffer.from(entry.data, 'base64');
    const text = (entry.compressed ? gunzipSync(raw) : raw).toString('utf8');
    const matches = text.match(DS_LINK);
    if (!matches) continue;
    removed += matches.length;
    const out = Buffer.from(text.replace(DS_LINK, ''), 'utf8');
    entry.data = (entry.compressed ? gzipSync(out) : out).toString('base64');
  }
  if (!removed) return { html, removed };
  return { html: html.slice(0, from) + '\n' + JSON.stringify(manifest) + '\n  ' + html.slice(end), removed };
}

await mkdir(screensDir, { recursive: true });

for (const [source, target] of Object.entries(FILES)) {
  const { html, removed } = stripDsLinks(await readFile(join(templatesDir, source), 'utf8'));
  // El último </body> literal es el del documento exterior; los del contenido
  // empaquetado van escapados, así que no coinciden.
  const at = html.lastIndexOf('</body>');
  if (at === -1) throw new Error(`No se encontró </body> en "${source}"`);
  const out = html.slice(0, at) + INJECT + html.slice(at);
  await writeFile(join(screensDir, target), out, 'utf8');
  console.log(`${source} → screens/${target}${removed ? ` (${removed} <link> _ds quitados)` : ''}`);
}

console.log(`Listo: ${Object.keys(FILES).length} pantallas en prototype/screens/`);
