import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { conMetadatos, PAGINAS, SITIO } from './paginas-compartibles.mjs';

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

test('/jugar is the adventure, in Spanish, with the hill card', () => {
  const jugar = conMetadatos(raiz, PAGINAS.jugar);
  assert.equal(valor(jugar, 'property', 'og:url'), `${SITIO}jugar`);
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
  for (const { imagen } of Object.values(PAGINAS)) {
    const archivo = imagen.split('/').pop();
    assert.ok(existsSync(new URL(`../public/${archivo}`, import.meta.url)), archivo);
  }
});
