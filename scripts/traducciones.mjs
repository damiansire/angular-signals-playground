// Keeps src/locale/messages.en.json in step with the texts marked in the app (docs/version-en-ingles.md).
// The English build fails on a text without its English version (`i18nMissingTranslation: "error"`),
// so every new or changed Spanish text needs an entry here: this script extracts the texts with
// Angular, adds each missing one as a copy of the Spanish (to be translated) and drops the ones the
// app no longer has.
//
//   node scripts/traducciones.mjs           updates messages.en.json and says how many are still in Spanish
//   node scripts/traducciones.mjs --check   changes nothing; fails if an entry is missing or left over,
//                                           or if a translation lost or renamed a placeholder
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const INGLES = join(raiz, 'src/locale/messages.en.json');

/** Adds what is missing as a Spanish copy, keeps what exists, drops what the app no longer has. */
export function alDia(origen, ingles) {
  const traducciones = {};
  const nuevas = [];
  for (const [id, texto] of Object.entries(origen)) {
    if (id in ingles) traducciones[id] = ingles[id];
    else {
      traducciones[id] = texto;
      nuevas.push(id);
    }
  }
  const sobrantes = Object.keys(ingles).filter((id) => !(id in origen));
  const enEspanol = Object.keys(origen).filter((id) => traducciones[id] === origen[id]);
  // A translation that drops or renames a placeholder loses the value it stands for, silently.
  const marcas = (texto) => (texto.match(/\{\$[^}]+\}/g) ?? []).sort().join(' ');
  const sinSusMarcas = Object.keys(origen).filter(
    (id) => marcas(traducciones[id]) !== marcas(origen[id]),
  );
  return { traducciones, nuevas, sobrantes, enEspanol, sinSusMarcas };
}

function extraer() {
  const carpeta = mkdtempSync(join(tmpdir(), 'traducciones-'));
  try {
    execFileSync(
      process.execPath,
      [
        // Resolved and not read from the root: a worktree has no `node_modules` of its own.
        fileURLToPath(new URL('./bin/ng.js', import.meta.resolve('@angular/cli/package.json'))),
        'extract-i18n',
        '--output-path',
        carpeta,
        '--progress=false',
      ],
      { cwd: raiz, stdio: ['ignore', 'ignore', 'inherit'] },
    );
    return JSON.parse(readFileSync(join(carpeta, 'messages.json'), 'utf8')).translations;
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const origen = extraer();
  const ingles = JSON.parse(readFileSync(INGLES, 'utf8'));
  const { traducciones, nuevas, sobrantes, enEspanol, sinSusMarcas } = alDia(
    origen,
    ingles.translations,
  );
  for (const id of sinSusMarcas) {
    console.error(`${id}: the placeholders differ\n  es: ${origen[id]}\n  en: ${traducciones[id]}`);
  }
  console.log(
    `${Object.keys(origen).length} texts: ${nuevas.length} new, ${sobrantes.length} left over, ` +
      `${enEspanol.length} still in Spanish`,
  );
  if (process.argv.includes('--check')) {
    if (nuevas.length || sobrantes.length || sinSusMarcas.length) {
      console.error(
        `Run \`node scripts/traducciones.mjs\`: ${[...nuevas, ...sobrantes].join(', ')}`,
      );
      process.exit(1);
    }
  } else {
    writeFileSync(
      INGLES,
      `${JSON.stringify({ ...ingles, translations: traducciones }, null, 2)}\n`,
    );
  }
}
