// The English build has to keep the same shape rules the Spanish one keeps (docs/version-en-ingles.md):
// a line that fits in a bubble, a box or a code block in Spanish can overflow once translated, and the
// specs only run in the source language. This loads src/locale/messages.en.json into Angular's own
// $localize and runs the same checks on the translated scripts and challenges.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '@angular/localize/init';
import { loadTranslations } from '@angular/localize';
import { build } from 'esbuild';
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(tmpdir(), 'ingles-test');
const { translations } = JSON.parse(
  readFileSync(join(raiz, 'src/locale/messages.en.json'), 'utf8'),
);
loadTranslations(translations);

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
    plugins: [
      {
        name: 'sin-componentes',
        setup(b) {
          b.onResolve({ filter: /\.component$/ }, (a) => ({ path: a.path, external: true }));
        },
      },
    ],
  });
  return import(`${pathToFileURL(salida).href}?t=${Date.now()}`);
}

const { problemasDeLinea } = await modulo('src/app/libs/guion.ts');

test('the English prologue fits its boxes', async () => {
  const { GUION, malformado, renglonesLargos } = await modulo(
    'src/app/integrada-vista/prologo-guion.ts',
  );
  assert.deepEqual(malformado(GUION), []);
  assert.deepEqual(renglonesLargos(GUION), []);
});

test('the English cinematics keep the rules of a line', async () => {
  const { CINEMATICAS } = await modulo('src/app/integrada-vista/cinematicas/cinematicas-datos.ts');
  const { problemasDe } = await modulo('src/app/integrada-vista/cinematicas/cinematica-guion.ts');
  assert.deepEqual(
    CINEMATICAS.flatMap((c) => problemasDe(c)),
    [],
  );
});

test('the English journey, manual, cart and lore lines keep the rules of a line', async () => {
  const { GUION_DEL_VIAJE } = await modulo('src/app/integrada-vista/guion-del-viaje.ts');
  const { GUION_DEL_MANUAL } = await modulo('src/app/integrada-vista/guion-del-manual.ts');
  const { GUION_DEL_CARRITO } = await modulo('src/app/practice/cart/guion-del-carrito.ts');
  const { LORE_INICIAL } = await modulo('src/app/integrada-vista/lore-inicial/lore-guion.ts');
  // The lines Damian approved with more words in Spanish keep that allowance (their specs list them).
  const deMas = { 'lore-tierra': 10, 'lore-zone': 10, 'viaje 1/3/mira': 9 };
  const lineas = [
    ...Object.entries(GUION_DEL_VIAJE).flatMap(([p, g]) =>
      Object.entries(g).map(([m, l]) => [`viaje ${p}/${m}`, l.txt, deMas[`viaje ${p}/${m}`]]),
    ),
    ...Object.entries(GUION_DEL_MANUAL).flatMap(([p, g]) =>
      Object.entries(g).flatMap(([m, ls]) => ls.map((l, i) => [`manual ${p}/${m}/${i}`, l.txt])),
    ),
    ...Object.entries(GUION_DEL_CARRITO).map(([m, l]) => [`carrito ${m}`, l.txt]),
    ...LORE_INICIAL.map((l) => [l.id, l.txt, deMas[l.id]]),
  ];
  const problemas = lineas.flatMap(([donde, txt, permitidas]) =>
    problemasDeLinea(txt)
      .filter((p) => !(permitidas && /^\d+ palabras/.test(p) && +p.split(' ')[0] <= permitidas))
      .map((p) => `${donde}: ${p} · "${txt}"`),
  );
  assert.deepEqual(problemas, []);
});

test('every English knob challenge keeps the shape of a closing', async () => {
  const { malformed } = await modulo('src/app/libs/manipulable-challenge.ts');
  const archivos = readdirSync(join(raiz, 'src/app/signals'), { recursive: true })
    .map(String)
    .filter((f) => f.endsWith('-systems.ts'));
  const problemas = [];
  for (const archivo of archivos) {
    const sistemas = await modulo(join('src/app/signals', archivo));
    for (const [nombre, sistema] of Object.entries(sistemas)) {
      if (!sistema || typeof sistema !== 'object' || typeof sistema.code !== 'function') continue;
      for (const p of malformed(sistema)) problemas.push(`${archivo} ${nombre}: ${p}`);
    }
  }
  assert.ok(archivos.length >= 11);
  assert.deepEqual(problemas, []);
});
