import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alDia } from './traducciones.mjs';

test('a missing text comes in as a copy of the Spanish, to be translated', () => {
  const { traducciones, nuevas, enEspanol } = alDia({ a: 'Hola', b: 'Chau' }, { a: 'Hello' });
  assert.deepEqual(traducciones, { a: 'Hello', b: 'Chau' });
  assert.deepEqual(nuevas, ['b']);
  assert.deepEqual(enEspanol, ['b']);
});

test('a text the app no longer has is dropped', () => {
  const { traducciones, sobrantes } = alDia({ a: 'Hola' }, { a: 'Hello', viejo: 'Old' });
  assert.deepEqual(traducciones, { a: 'Hello' });
  assert.deepEqual(sobrantes, ['viejo']);
});
