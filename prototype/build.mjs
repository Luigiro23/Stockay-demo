// Genera prototype/screens/ a partir de las plantillas de templates/.
// Uso: node prototype/build.mjs
// templates/ es de solo lectura: aquí solo se lee de ahí.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

await mkdir(screensDir, { recursive: true });

for (const [source, target] of Object.entries(FILES)) {
  const html = await readFile(join(templatesDir, source), 'utf8');
  // El último </body> literal es el del documento exterior; los del contenido
  // empaquetado van escapados, así que no coinciden.
  const at = html.lastIndexOf('</body>');
  if (at === -1) throw new Error(`No se encontró </body> en "${source}"`);
  const out = html.slice(0, at) + INJECT + html.slice(at);
  await writeFile(join(screensDir, target), out, 'utf8');
  console.log(`${source} → screens/${target}`);
}

console.log(`Listo: ${Object.keys(FILES).length} pantallas en prototype/screens/`);
