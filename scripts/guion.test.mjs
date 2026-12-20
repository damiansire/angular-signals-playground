import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { armarGuion, TRAMOS } from './guion.mjs';

// One bundle for every assertion: building the skeleton compiles a dozen TypeScript modules.
const entero = armarGuion();

test('the whole journey lists every stretch in play order', async () => {
  const md = await entero;
  const titulos = [...md.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  assert.equal(titulos[0], 'La colina');
  assert.equal(titulos[1], 'La cinemática del lore');
  assert.equal(titulos[2], 'El prólogo');
  assert.ok(titulos.indexOf('La revelación') < titulos.indexOf('El final'));
  assert.equal(titulos.at(-3), 'El epílogo');
  for (let cap = 1; cap <= 11; cap++) {
    assert.ok(
      titulos.some((t) => t.startsWith(`${cap} · `)),
      `chapter ${cap} is missing`,
    );
  }
});

test('every knob challenge has a solution', async () => {
  assert.doesNotMatch(await entero, /no tiene solución/);
});

test('the lore lists the narrator, without a recorded voice until it is generated', async () => {
  const md = await armarGuion({ desde: 'lore', hasta: 'lore' });
  assert.match(md, /`lore-necesitaba` \*\*Narrador:\*\* Al principio, la IA necesitaba/);
  assert.doesNotMatch(md, /^## (La colina|El prólogo)/m);
});

test('a stretch keeps only its stages', async () => {
  const md = await armarGuion({ desde: '5', hasta: '5' });
  assert.match(md, /^## 5 · /m);
  assert.doesNotMatch(md, /^## (La colina|El prólogo|4 · |6 · )/m);
});

test('an unknown stretch key fails with the valid ones', async () => {
  await assert.rejects(armarGuion({ desde: 'nope' }), new RegExp(TRAMOS.join(', ')));
});

/** The rows of a `| Quién | Línea |` table under a `### <titulo>` heading of the approved script. */
function tablaAprobada(md, titulo) {
  const desde = md.indexOf(`### ${titulo}\n`);
  assert.ok(desde >= 0, `"${titulo}" is missing in recorrido.md`);
  const seccion = md.slice(desde).split(/\n#{2,3} /)[0];
  return [...seccion.matchAll(/^\| ([^|]+?) +\| ([^|]+?) +\|$/gm)]
    .map((m) => [m[1], m[2]])
    .filter(([quien]) => quien !== 'Quién' && !/^-+$/.test(quien));
}

test('the epilogue says, word for word, what Damian approved in recorrido.md (D-91)', async () => {
  const md = await armarGuion({ desde: 'epilogo', hasta: 'epilogo' });
  const enElJuego = [...md.matchAll(/^- `[^`]+` \*\*(.+?):\*\* (.+?)(?: 🔇)?(?: · .*)?$/gm)].map(
    (m) => [m[1], m[2].replace(/ \/ /g, ' ')],
  );
  const recorrido = readFileSync(new URL('../docs/historia/recorrido.md', import.meta.url), 'utf8');
  const aprobado = [
    ...tablaAprobada(recorrido, 'La colina, todos juntos'),
    ...tablaAprobada(recorrido, 'La flota'),
  ];
  assert.equal(aprobado.length, 15);
  assert.deepEqual(enElJuego, aprobado);
});
