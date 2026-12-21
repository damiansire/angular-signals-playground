import { ɵRuntimeError } from '@angular/core';

import { ENTRE_RECARGAS_MS, esArchivoDeOtraVersion, puedeRecargar } from './version-nueva';

describe('version-nueva', () => {
  it('reconoce el import que falta en cada navegador', () => {
    const url = 'https://damiansire.github.io/angular-signals-adventure/chunk-B0pXC6tJ.js';
    expect(
      esArchivoDeOtraVersion(new TypeError(`Failed to fetch dynamically imported module: ${url}`)),
    ).toBe(true);
    expect(
      esArchivoDeOtraVersion(new TypeError(`error loading dynamically imported module: ${url}`)),
    ).toBe(true);
    expect(esArchivoDeOtraVersion(new TypeError('Importing a module script failed.'))).toBe(true);
  });

  it('reconoce el @defer que no pudo cargar su archivo, aunque producción le saque el mensaje', () => {
    // What a production build throws: the code and nothing else (no `ngDevMode` text).
    expect(esArchivoDeOtraVersion(new ɵRuntimeError(-750 as never, ''))).toBe(true);
    expect(esArchivoDeOtraVersion(new ɵRuntimeError(-100 as never, ''))).toBe(false);
  });

  it('no confunde otros errores con una versión nueva', () => {
    expect(esArchivoDeOtraVersion(new Error('prologo-escena: falta la línea "x"'))).toBe(false);
    expect(esArchivoDeOtraVersion(new TypeError('Failed to fetch'))).toBe(false);
    expect(esArchivoDeOtraVersion(undefined)).toBe(false);
    expect(esArchivoDeOtraVersion({ message: 'Failed to fetch dynamically imported module' })).toBe(
      false,
    );
  });

  it('recarga una sola vez: si el archivo sigue sin llegar, es la red', () => {
    expect(puedeRecargar(1000, null)).toBe(true);
    expect(puedeRecargar(1000 + ENTRE_RECARGAS_MS - 1, 1000)).toBe(false);
    expect(puedeRecargar(1000 + ENTRE_RECARGAS_MS, 1000)).toBe(true);
  });
});
