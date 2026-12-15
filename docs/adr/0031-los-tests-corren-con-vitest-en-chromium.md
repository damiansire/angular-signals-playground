# 0031. Los tests corren con Vitest en un Chromium headless, no con Karma

## Contexto

Los ~1300 specs corrían con Karma y Jasmine (`@angular/build:karma`). Karma está deprecado y
Angular 21+ trae por defecto `@angular/build:unit-test` con Vitest. Además, los únicos avisos de
`npm audit` (6 moderados, glob/minimatch) venían de karma y karma-coverage, y en la PC de Damian,
que no tiene Chrome, Karma solo corría conectándole un Edge a mano: desde Edge 157 el lanzador de
Karma lo daba por caído a mitad de la suite.

## Decisión

1. **`ng test` usa `@angular/build:unit-test` con Vitest en modo navegador**, con Playwright y su
   Chromium headless (`browsers: ["ChromiumHeadless"]`). No jsdom ni happy-dom: muchos specs miden
   cosas que solo da un navegador real (`requestAnimationFrame`, `getAnimations`,
   `getBoundingClientRect`, `matchMedia`, `PointerEvent`, `AudioContext`, axe-core).
2. **`vitest-base.config.mts` conserva dos costumbres de Jasmine** en las que los specs se apoyan:
   cada espía se restaura al terminar su spec (`restoreMocks`), y el reloj falso solo simula
   `setTimeout`, `setInterval` y `Date`, como `jasmine.clock()`, así que los cuadros y
   `performance.now` siguen corriendo.
3. **Los specs se pasaron con el schematic de Angular**, sin tocar los worktrees de otras sesiones:
   `ng g refactor-jasmine-vitest --browser-mode --include=src`. A mano, lo que no cubre:
   `spyOnGlobalErrorsAsync` y `integrada-vista/testing/cuadros.ts`.
4. **El Chromium se instala una vez** con `npx playwright install chromium --only-shell`; CI lo
   instala antes de `npm test`. `npm test` ya no queda en modo watch: para eso está
   `npm run test:watch`.
5. Reemplaza la línea de CONTRIBUTING.md que daba a Karma como decisión cerrada.

## Consecuencias

- Fuera karma, karma-*, jasmine-core, @types/jasmine e istanbul-lib-instrument; `npm audit` queda
  sin avisos. No hay cobertura configurada (no la había en CI).
- No hace falta `CHROME_BIN`; si está definida, el builder la usa como ejecutable de Chromium.
- La suite entera tarda unos 10 s en vez de minutos.
- La ventana de los tests ya no es la de Karma (735x485): con 414x896, axe vio la perilla de los
  desafíos, que antes quedaba fuera de pantalla, y encontró que su nombre accesible no incluía el
  código visible. Se arregló en `manipulable-system`, no se tapó achicando la ventana.
- Si falla un spec, Vitest guarda la captura en `.vitest/` (ignorada por git).
