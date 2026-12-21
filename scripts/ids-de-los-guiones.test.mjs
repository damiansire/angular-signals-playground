// Every line of the scripts is translated under the id of its line, the same id its recorded voice
// has (`voces-grabadas.ts`): so the English voice of a line is found by the same id, and who speaks,
// the order and the timing stay in one file (docs/version-en-ingles.md). A text marked with another
// id, or not marked, would fail here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '@angular/localize/init';
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(tmpdir(), 'ids-de-los-guiones');

// Each marked text comes out as «its id», so a line shows the id it was marked with.
$localize.translate = (partes) => {
  const id = partes.raw[0].match(/^:[^:]*@@([^:]+):/)?.[1] ?? 'sin-id';
  const marca = Object.assign([`«${id}»`], { raw: [`«${id}»`] });
  return [marca, []];
};

async function modulo(ruta) {
  mkdirSync(TMP, { recursive: true });
  const salida = join(TMP, `${ruta.replace(/[\\/.]/g, '_')}.mjs`);
  await build({
    entryPoints: [join(raiz, ruta)],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    outfile: salida,
    logLevel: 'error',
  });
  return import(`${pathToFileURL(salida).href}?t=${Date.now()}`);
}

const comoSuId = (lineas) => {
  for (const { id, txt } of lineas) assert.equal(txt.replace(/…$/, ''), `«${id}»`, id);
  return lineas.length;
};

test('each line of every script is translated under its own id', async () => {
  const prologo = await modulo('src/app/integrada-vista/prologo-guion.ts');
  const cine = await modulo('src/app/integrada-vista/cinematicas/cinematicas-datos.ts');
  const viaje = await modulo('src/app/integrada-vista/guion-del-viaje.ts');
  const manual = await modulo('src/app/integrada-vista/guion-del-manual.ts');
  const colina = await modulo('src/app/integrada-vista/pensamientos-de-la-colina.ts');
  const lore = await modulo('src/app/integrada-vista/lore-inicial/lore-guion.ts');
  const total =
    comoSuId(prologo.GUION) +
    comoSuId(cine.CINEMATICAS.flatMap((c) => c.lineas)) +
    comoSuId(
      Object.entries(viaje.GUION_DEL_VIAJE).flatMap(([pagina, momentos]) =>
        Object.entries(momentos).map(([momento, l]) => ({
          txt: l.txt,
          id: viaje.idDeLineaDelViaje(pagina, momento),
        })),
      ),
    ) +
    comoSuId(
      Object.entries(manual.GUION_DEL_MANUAL).flatMap(([pagina, momentos]) =>
        Object.entries(momentos).flatMap(([momento, lineas]) =>
          lineas.map((l, i) => ({ txt: l.txt, id: manual.idDeLineaDelManual(pagina, momento, i) })),
        ),
      ),
    ) +
    comoSuId(colina.PENSAMIENTOS_DE_LA_COLINA) +
    comoSuId(lore.LORE_INICIAL);
  assert.ok(total > 300, `only ${total} lines`);
});
