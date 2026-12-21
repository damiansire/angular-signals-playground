import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  conMetadatos,
  PAGINAS,
  PAGINAS_EN,
  rutasConocidas,
  SITIO,
} from './paginas-compartibles.mjs';

const raiz = readFileSync(new URL('../src/index.html', import.meta.url), 'utf8');
const musica = conMetadatos(raiz, PAGINAS.music);
const valor = (html, atributo, nombre) =>
  html.match(new RegExp(`<meta ${atributo}="${nombre}" content="([^"]*)"`))?.[1];

test('the /music card points at its own address and image', () => {
  assert.equal(valor(musica, 'property', 'og:url'), PAGINAS.music.url);
  assert.equal(valor(musica, 'property', 'og:image'), PAGINAS.music.imagen);
  assert.equal(valor(musica, 'name', 'twitter:image'), PAGINAS.music.imagen);
  assert.match(musica, new RegExp(`<link rel="canonical" href="${PAGINAS.music.url}" />`));
  assert.match(musica, /<html lang="en"/);
});

test('no tag of the root card is left behind', () => {
  assert.doesNotMatch(musica, /tarjeta-inicio\.jpg|qué hacemos hoy|lang="es"/);
});

test('/play is the adventure, in Spanish, with the hill card', () => {
  const jugar = conMetadatos(raiz, PAGINAS.play);
  assert.equal(valor(jugar, 'property', 'og:url'), `${SITIO}play`);
  assert.equal(valor(jugar, 'property', 'og:image'), `${SITIO}tarjeta-social.jpg`);
  assert.match(jugar, /<html lang="es"/);
  assert.doesNotMatch(jugar, /tarjeta-inicio\.jpg|qué hacemos hoy/);
});

test('quotes in a text do not break the tag', () => {
  assert.equal(
    valor(musica, 'property', 'og:title'),
    "Angie's Planet · music to code to · Angular Signals",
  );
  const conComillas = conMetadatos(raiz, { ...PAGINAS.music, description: 'a "b"' });
  assert.equal(valor(conComillas, 'name', 'description'), 'a &quot;b&quot;');
});

test('a missing tag fails instead of shipping a half card', () => {
  assert.throws(() =>
    conMetadatos(raiz.replace(/<meta\s+property="og:image"/, '<x'), PAGINAS.music),
  );
});

test('every image of a card is in public/', () => {
  for (const { imagen } of [...Object.values(PAGINAS), ...Object.values(PAGINAS_EN)]) {
    const archivo = imagen.split('/').pop();
    assert.ok(existsSync(new URL(`../public/${archivo}`, import.meta.url)), archivo);
  }
});

test('the English pages live under en/, in English', () => {
  for (const [ruta, pagina] of Object.entries(PAGINAS_EN)) {
    const html = conMetadatos(raiz, pagina);
    // /planeta is the old address of /music, and points at it.
    const propia = { index: '', planeta: 'music' }[ruta] ?? ruta;
    assert.equal(valor(html, 'property', 'og:url'), `${SITIO}en/${propia}`);
    assert.match(html, /<html lang="en"/);
    assert.doesNotMatch(html, /og:locale" content="es/);
    assert.equal(
      valor(html, 'property', 'og:site_name'),
      'Angular Signals: an interactive introduction',
    );
  }
});

test('each page names the site in its own language', () => {
  assert.equal(
    valor(conMetadatos(raiz, PAGINAS.play), 'property', 'og:site_name'),
    'Angular Signals: introducción interactiva',
  );
  assert.equal(
    valor(musica, 'property', 'og:site_name'),
    'Angular Signals: an interactive introduction',
  );
});

test('every address of the router has its own page, so no deep link goes through 404.html', async () => {
  const rutas = await rutasConocidas();
  const app = readFileSync(new URL('../src/app/app.routes.ts', import.meta.url), 'utf8');
  for (const [, ruta] of app.matchAll(/path: '([^']*)'/g)) {
    if (ruta === '' || ruta === '**' || ruta in PAGINAS) continue;
    const fija = ruta.split('/:')[0];
    assert.ok(
      rutas.some((r) => r === ruta || (ruta.includes('/:') && r.startsWith(`${fija}/`))),
      ruta,
    );
  }
  assert.ok(rutas.includes('cine/1'));
});
