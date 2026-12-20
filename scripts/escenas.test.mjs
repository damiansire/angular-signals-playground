import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { elegir, ESCENAS, leerOpciones, PAGINAS, paginaDeHoja } from './escenas.mjs';

const leer = (ruta) => readFileSync(new URL(`../src/app/${ruta}`, import.meta.url), 'utf8');
const enLaUrl = (clave) =>
  ESCENAS.map((e) => new URLSearchParams(e.url.split('?')[1]).get(clave)).filter(Boolean);

test('no id is repeated: one capture would overwrite the other', () => {
  assert.equal(new Set(ESCENAS.map((e) => e.id)).size, ESCENAS.length);
});

test('every page of the journey has its scene', () => {
  const arbol = leer('signals/signals-routes-tree.ts');
  const porNivel = new Map();
  for (const [, nivel] of arbol.matchAll(/import\(\s*'\.\/level-(\d+)-[^']*\/sub-levels\//g)) {
    if (nivel !== '0') porNivel.set(Number(nivel), (porNivel.get(Number(nivel)) ?? 0) + 1);
  }
  const esperadas = [...porNivel].sort(([a], [b]) => a - b).map(([, cuantas]) => cuantas);
  assert.deepEqual(PAGINAS, esperadas);
});

// A name that no longer exists does not fail in the game: it opens the beginning, and the capture
// would show another moment without anyone noticing.
test('every moment a scene asks for still exists', () => {
  const guion = leer('integrada-vista/prologo-guion.ts');
  for (const linea of enLaUrl('prologo')) assert.ok(guion.includes(`'${linea}'`), linea);
  const cine = leer('integrada-vista/cinematicas/cinematicas-datos.ts');
  for (const beat of enLaUrl('cuadro')) assert.ok(cine.includes(`'${beat}'`), beat);
  const rutina = leer('integrada-vista/planeta/rutina.ts');
  for (const accion of enLaUrl('desde')) assert.ok(rutina.includes(`'${accion}'`), accion);
});

test('filters by the start of the id, and complains about one that hits nothing', () => {
  assert.deepEqual(
    elegir(['pagina-07']).map((e) => e.id),
    [1, 2, 3, 4, 5, 6].map((p) => `pagina-07-${p}`),
  );
  assert.equal(elegir([]).length, ESCENAS.length);
  assert.throws(() => elegir(['molecula']), /molecula/);
});

test('reads the options, and rejects a size or a flag it does not know', () => {
  const o = leerOpciones(['cine', '--tamano', 'ultra,celular', '--base', 'http://localhost:4300']);
  assert.deepEqual(o.filtros, ['cine']);
  assert.deepEqual(o.tamanos, ['ultra', 'celular']);
  assert.equal(o.base, 'http://localhost:4300/');
  assert.throws(() => leerOpciones(['--tamano', 'tele']), /tele/);
  assert.throws(() => leerOpciones(['--tamano']), /Falta/);
  assert.throws(() => leerOpciones(['--nada']), /--nada/);
});

test('the sheet marks the scene that failed', () => {
  const html = paginaDeHoja('cine', [
    { id: 'cine-01', archivo: 'cine-01.jpg', fallas: [] },
    { id: 'cine-02', archivo: 'cine-02.jpg', fallas: ['no se ve .cine'] },
  ]);
  assert.equal(html.match(/class="mal"/g).length, 1);
  assert.match(html, /cine-02 · FALLÓ/);
});
