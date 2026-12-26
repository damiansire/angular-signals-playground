# AGENTS.md — Angular Signals (Interactive Introduction)

Guía para agentes (y humanos) que contribuyen a este repo. Es un proyecto
educativo de **Angular 22**: una sola app standalone, signal-first, `OnPush` en
todos lados, estilada con Tailwind. No es una librería ni un monorepo.

## Cómo trabajar

- Cambios chicos y acotados, que se lean como diffs — no reescrituras masivas.
- Las mejoras de código que faltan están en [`docs/pendientes-codigo.md`](./docs/pendientes-codigo.md),
  con lo que ya se descartó y por qué.
- **Tests antes que UI**: la lógica de dominio (parsers, helpers, transformación
  de datos en `libs/`) se valida como **función pura sobre fixtures**, sin
  `TestBed` ni navegador. La pantalla se prueba aparte.
- Si tocás lógica de dominio, dejá un test que la cubra.
- **Un desafío no dice nada que Angular no haga:** su `settle` se escribe a mano, así que
  `signals/desafios-contra-angular.spec.ts` corre el código de cada posición de la perilla en Angular
  real y compara las lecturas. Un desafío nuevo suma ahí su corrida.
- Antes de dar por terminado un cambio de código, corré lo mismo que CI, sin
  errores ni warnings nuevos (`npm test` corre una vez; `npm run test:watch` queda mirando). Los
  tests son Vitest en un Chromium headless de Playwright ([ADR 0031](./docs/adr/0031-los-tests-corren-con-vitest-en-chromium.md)):
  la primera vez, `npx playwright install chromium --only-shell`.

  ```bash
  npm run lint && npm run format:check && npm run gate:prosa && npm run test:scripts && npm test && npm run build
  ```

  Si un paso falla en CI, el PR no mergea y el deploy a Pages tampoco ocurre:
  `deploy.yml` escucha el resultado de CI, no el push.

- **`gate:prosa` es un ratchet de palabras por pantalla:** explica la demo, no el
  párrafo. Una pantalla puede quedar más corta, nunca más larga: si el gate falla
  porque sumaste texto, recortá. `--update` solo baja la línea base, y
  `--rebaseline` es únicamente para cuando cambia la definición de la métrica.
- Usá siempre sintaxis Angular moderna: `inject()`, control flow (`@if`/`@for`),
  APIs de signals (`signal`/`computed`/`effect`/`input`/`output`/`model`),
  componentes standalone. Nada de `NgModule`. ESLint lo exige: los campos signal
  van `readonly` y todo `<button>` declara su `type`.

## Verificación visual

La vista integrada anima con rAF, y eso cuelga a algunas herramientas de captura.
Esto es lo que funciona:

- **Capturá con la pestaña visible.** Con la pestaña oculta el navegador pausa
  el rAF, y un screenshot que espera un cuadro nuevo se queda esperando.
  Cualquier navegador real manejado por CDP sirve (Puppeteer o Playwright,
  incluso en headless).
- **Dev server:** `npm start`, en `http://localhost:4200`. Antes de afirmar que
  corre, chequeá que responda: se cae sin avisar. Y un error de compilación
  transitorio corta el HMR de la pestaña aunque el server se recupere: si "no
  se ven los cambios", primero verificá server y bundle, no el código.
- **Falso bug conocido:** una pestaña en segundo plano pausa `rAF` y
  `scroll-behavior: smooth`. Un "bug de navegación o de scroll" que solo pasa
  con la pestaña oculta no es un bug: verificá con la pestaña visible antes de
  depurar.
- **Cierre de cambio visual = dos chequeos separados y obligatorios:**
  (1) ¿renderiza sin error? y (2) ¿se ve bien compuesto? El segundo exige una
  captura real MIRADA, nunca solo mediciones de DOM. Para colisiones o
  superposición, además de mirar: medí el overlap con
  `getBoundingClientRect()` contra TODOS los vecinos (título, contador, dots,
  órbita), no contra uno solo.
- **Gate de diseño:** todo cambio que toque la parte visual de `integrada-vista/`
  (sus módulos imperativos o su CSS) cierra con una pasada completa contra
  `DESIGN-CHECKLIST.md`, todos los ítems, ANTES de declararlo bueno. Que quien
  lo hizo diga "quedó bien" no es veredicto.
- **NO verifiques la navegación con eventos SINTÉTICOS.** `btn.click()` y
  `dispatchEvent(new MouseEvent/KeyboardEvent)` disparan el handler pero
  `goToUnit` no avanza, y las mediciones carrean con las animaciones de scroll:
  dan falsos negativos ("el índice no navega") y dejan la instancia en un
  estado inconsistente. Con **input real** (un click de puntero o una rueda por
  CDP) anda a la primera. Clickeá por selector y no por coordenadas de un
  screenshot escalado.
- **Capturá la pantalla entera y recortá después.** Una captura con `clip`
  justo después de un click hace saltar el recorrido al sub-nivel siguiente
  (el `captureBeyondViewport` agranda la página un instante). Y no edites el
  código mientras un barrido mide contra el dev server: un error de compilación
  a mitad de camino pone su overlay oscuro encima y contamina las capturas.
- **Todas las escenas de una vez:** con el dev server corriendo, `npm run escenas` captura cada
  momento del juego (inicio, lore, prólogo, cinemáticas, las 36 páginas, la base, construirla, el vuelo, el planeta y la práctica)
  en escritorio y celular, y deja una hoja por grupo en `pruebas/escenas/`. Mirala después de un
  cambio visual para encontrar lo que se rompió en una pantalla que no abriste. Para un grupo solo,
  `npm run escenas -- cine`; para la pantalla ancha, `--tamano ultra`, y para la mitad de esa
  pantalla, `--tamano ventana`. Falla si una escena no abre o la página tira un error; si se ve
  bien, lo decide quien mira. Un momento nuevo se suma a `ESCENAS`, en `scripts/escenas.mjs`.
- **Al terminar una revisión, actualizá `DESIGN-CHECKLIST.md`** con cada defecto
  detectado Y resuelto: es la regla del propio archivo, y es lo que evita que
  la familia de defectos vuelva.

## Antes de construir features visuales grandes

- **Alcance primero:** ante "integrar/migrar X", inventariá el universo real
  (p.ej. `signals/signals-routes-tree.ts`) y confirmalo en una frase antes del primer caso.
- **Referencia visual externa:** confirmá elemento por elemento qué se traslada.
- **"Que se sienta X"** se traduce a una lista escrita de anti-patrones (ver la
  gramática de modal en `DESIGN-CHECKLIST.md`).
- **Syncs bidireccionales** (URL↔estado, navegación↔UI): al menos un test por
  dirección.
- **Sonido y música:** los requisitos están en [`docs/sonido.md`](./docs/sonido.md). Todo cambio de
  lo que suena los respeta, y todo pedido nuevo sobre el sonido se anota ahí con fecha.
- **Versión en inglés:** se compila aparte, en `en/` ([`docs/version-en-ingles.md`](./docs/version-en-ingles.md)).
  Todo texto que se ve o se oye va con `` $localize`…` `` en TypeScript: los del template, en el objeto
  `textos` del componente (`{{ textos.x }}`, `[concept]="textos.x"`), y las líneas de los guiones con
  el `id` de su línea (`` $localize`:@@<id>:…` ``). **Nunca `i18n` en un template:** trae el runtime de
  i18n de Angular, +13 kB en la primera carga de las dos versiones.
  Si sumás o cambiás un texto, corré `npm run traducciones`: agrega a `src/locale/messages.en.json`
  lo que falta (como copia en español, para traducir). Sin eso, `npm run build` falla en la versión
  en inglés. `npm run start:en` sirve la versión en inglés.
- **Voces de Gemini:** el prólogo, las cinemáticas, las hojas del viaje y la colina hablan con mp3
  generados por `scripts/voces.mjs` ([`docs/voces.md`](./docs/voces.md)). Si cambiás el texto de
  una línea de esos guiones, su voz queda vieja y esa línea vuelve a los blips (o queda muda, en el
  viaje) hasta regenerarla; generar gasta crédito real (avisá antes).
- **Historia:** el canon (quién es quién y el bucle de Angie), el recorrido por
  etapas y lo que falta cerrar están en [`docs/historia/`](./docs/historia/README.md).
  Leelo antes de tocar guiones, cinemáticas o el orden de los conceptos.
- **Poses de Angie:** las que no son de frente salen de su modelo 3D propio,
  `src/app/libs/angie-3d.ts` (`proyectar({ yaw, pitch })`), nunca a mano. Si cambiás su forma,
  medila contra el oficial con [`scripts/angie-3d/`](./scripts/angie-3d/README.md).

## Cómo se saca el guion

Para leer un tramo de la vista integrada toque por toque (la skill general `guion-paso-a-paso`, en
`~/.claude/skills`):

1. **Textos:** `node scripts/guion.mjs [--desde X] [--hasta Y] [--salida ruta.md]`. Tramos, en orden
   de juego: `colina`, `lore`, `prologo`, `1` … `11`, `revelacion`, `final`. Saca de los datos quién dice
   qué (prólogo, cinemáticas, líneas del viaje), qué líneas no tienen voz grabada, dónde se frena el
   prólogo para el minijuego, el manual y el árbol, la tarjeta de cada página y el código roto y
   sano de cada desafío de perilla, con la tabla «Qué aprendes en cada paso».
2. **Coreografía**, leyendo el código: la colina y el aviso en `inicio-angie.ts` y
   `aviso-auriculares/`; la cinemática del lore en `lore-inicial/` (`lore-escena.ts` dice dónde está
   cada cosa en cada instante); el prólogo en `prologo-anomalia.ts` (el motor), `prologo-escena.ts` (las
   paradas) y `operadores-del-prologo.ts`; el manual y el árbol en `manual-de-a-bordo.ts` y
   `signals/level-0-introduction/`; el viaje en `viaje.ts`, `cinematicas/escenas/escena-NN` y los
   viajes que se vuelan (capítulos 2 a 4) en `vuelo/`, que dice las mismas líneas, y cada
   página en `signals/level-N-*/sub-levels/` (demo + `closingSystem`); quién habla con qué voz en
   `voces-grabadas.ts`. El recorrido entero se partió en 7 partes: arranque y colina, prólogo hasta
   el manual, manual y árbol, adentro hasta Angie, arco I (con la mecánica del viaje), arco II, y
   arco III con la revelación y el final.
3. **Entrega:** `docs/guiones/guion-paso-a-paso-<tramo>-<AAAA-MM-DD>.md`. Es una foto: no se
   reescribe, se saca otra.

Trampas propias: en el viaje, la tarjeta de la página (`concept`/`action`/`observe`) no está a la
vista: es la pista de Angie, que se abre tocando a la mascota. El prólogo corre con reloj
(`armarReloj`): tocar la escena no pasa ni acelera sus líneas, sólo hace reaccionar a las naves; la
línea se adelanta con el botón `»` o la flecha derecha (`adelantar`). La colina y
las cinemáticas sí se pasan por toques (`toque-de-dialogo.ts`). Con movimiento reducido el prólogo
salta de parada en parada y la colina no se ve: miralo aparte.

## Mapa del repo → scope de commit

Cada área de `src/app/` mapea a un scope de commit. Usá el scope del área que
realmente tocás; no inventes scopes nuevos.

| Directorio                 | Qué contiene                                                     | Scope        |
| -------------------------- | ---------------------------------------------------------------- | ------------ |
| `src/app/integrada-vista/` | Vista integrada: prólogo y viaje por los 11 capítulos (ruta `/`) | `integrada`  |
| `src/app/practice/`        | Ejemplos aplicados para usar lo aprendido (`/practica/*`)        | `practice`   |
| `src/app/signals/`         | Los niveles de aprendizaje (0–11) y sus sub-niveles              | `signals`    |
| `src/app/components/`      | Componentes de feature (historiales, formulario, balizas…)       | `components` |
| `src/app/components-atom/` | Bloques atómicos de UI (code, concept card, title, caja…)        | `atom`       |
| `src/app/components-draw/` | Componentes de dibujo/visualización                              | `draw`       |
| `src/app/layouts/`         | Layouts de página reutilizables                                  | `layouts`    |
| `src/app/libs/`            | Helpers agnósticos del framework (p.ej. parser de HTML)          | `libs`       |
| `src/app/interfaces/`      | Tipos TypeScript compartidos                                     | `interfaces` |
| Routing / arranque         | `app.routes.ts`, `app.config.ts`, navegación                     | `routing`    |
| Config / tooling           | tsconfig, eslint, angular.json, package.json, CI                 | `config`     |
| README / docs              | Documentación                                                    | sin scope    |

## Commits

- **Conventional commits, en inglés** (desde el 2026-11-14; los anteriores
  quedan en español). Formato: `type(scope): summary`.
- Tipos válidos: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`.
- `scope` debe ser uno de la columna **Scope** de la tabla de arriba (lista
  cerrada); la documentación va sin scope (`docs: …`). Si un cambio cruza varias
  áreas, partilo en commits atómicos.
- No mezcles refactor y feature en el mismo commit.
- El mensaje describe **solo el cambio**. Header ≤ 100 caracteres.
- Sin atribución a herramientas ni `Co-Authored-By`.

## Cómo entra un cambio

`master` solo acepta pull requests, con `Lint, format y tests` y `hygiene` en verde, y los mergea
con rebase. Un push directo se rechaza.

- **Un PR por cambio que se pueda revertir solo.** Un arreglo va con su test; el refactor que
  prepara una función, en su propio PR, antes.
- **Con rebase, cada commit queda en `master`:** cada uno tiene que andar por su cuenta. La rama
  sale de la última `master` de este repo (no la de un fork, que puede estar atrasada) y se pone al
  día con rebase, sin commits de merge.
- **La descripción va en inglés y es corta:** por qué hacía falta (`Why`), qué cambió
  (`What changed`), cómo se comprobó (`Verification`) y qué más dependía de esto
  (`Also updated`). Un cambio que se ve lleva una captura o un GIF.
- **Lo revisa alguien que no lo escribió**, que puede ser otro agente. Lo que encontró queda en un
  comentario del PR que empieza con `## Review of <commit>`. La documentación sola no la necesita;
  lo que leen los agentes, sí: este archivo, `CLAUDE.md`, `CONTRIBUTING.md`, `DESIGN-CHECKLIST.md` y
  `.claude/`.
- **Quien mantiene el repo activa el merge después de la revisión** (`gh pr merge --auto --rebase`)
  y GitHub lo mergea cuando los controles quedan en verde. Un commit nuevo pide otra revisión:
  antes de subirlo se apaga el merge (`gh pr merge --disable-auto`), porque si no entra sin leer.

## Contribuciones

Qué PRs se aceptan y cuáles no está en [CONTRIBUTING.md](./CONTRIBUTING.md). En
corto: nada de reescrituras masivas ni cambios de stack.

## Convenciones de código

- **Las áreas dependen en una sola dirección** ([ADR 0024](./docs/adr/0024-las-areas-dependen-en-una-sola-direccion.md)):
  `libs`/`interfaces` → `components-draw` → `components-atom` → `components`/`layouts` →
  `signals`/`practice` → `integrada-vista` → arranque. El mapa es `PUEDE_IMPORTAR` en
  `eslint.config.js` y `npm run lint` lo hace cumplir. Lo que comparten dos áreas que no se
  conocen baja a `libs/`; ningún área importa `app.routes.ts`.
- **Change detection:** `OnPush` en todos los componentes (lo exige ESLint). El
  estado de la vista vive en **signals**: hoy nada llama `markForCheck()`, y si
  hiciera falta, es la excepción que se explica en un comentario.
- **Nombres por dominio, no por mecanismo:** un componente o un signal se
  nombra por lo que significa en el playground (`signalLevel`, `benchFrame`),
  no por su tipo interno.
- **Los comentarios explican el PORQUÉ, nunca el QUÉ:** si un comentario
  parafrasea la línea de abajo, se borra o se renombra la variable.
- **Los comentarios del código van en inglés** (desde el 2026-11-14): todo
  comentario nuevo o que se reescribe. Los que ya están en español se traducen
  cuando se toca ese código, no en una pasada masiva.
- **Fail-fast en los pocos bordes async:** si se agrega un fetch de datos o un
  timer (p.ej. en `signals/level-6-resource/` o `level-10-debounced/`), va con
  timeout o cleanup explícito (`effect` con `onCleanup`, no un `setTimeout`
  suelto).
- Las imágenes del README viven en `docs/preview/` y son capturas reales: una animación por cada lado
  de la primera pantalla (`angie-viaja.webp`, la aventura hasta el título; `angie-musica.webp`, la
  música) y una escena del lore, de una cinemática y del viaje. Si cambia algo de lo que muestran, hay
  que regenerarlas con `node docs/preview/capturar.mjs`, el dev server corriendo y, para las
  animaciones, un ffmpeg en `FFMPEG`. Las tarjetas para compartir (`og:image`) son otras, una por
  link, en `public/` y capturadas con los scripts de `docs/tarjeta-social/`:
  - **Inicio** (`/`): `tarjeta-inicio.jpg`, el planeta de la elección con «¿Qué hacemos hoy?» y el
    menú (`capturar-inicio.mjs`). Sus textos están en `src/index.html`.
  - **Nueva partida** (`/play`): `tarjeta-social.jpg`, la colina con el título del juego y Angie con
    capa (`capturar.mjs`, `capa.svg`).
  - **Música** (`/music`, y `/planeta`, su dirección vieja): `tarjeta-musica.jpg`, Angie en su
    ventana mientras nieva, vestida de Navidad y sin controles (`capturar-musica.mjs`).
  - **En inglés** (`/en/...`), dos ilustraciones de Gemini que eligió Damian el 2026-12-21, con el
    título en inglés: `tarjeta-en.jpg` para `/en/` y `/en/play`, y `tarjeta-musica-en.jpg` para
    `/en/music`. No salen de una captura: `python docs/tarjeta-social/tarjetas-en.py` las arma desde
    sus fuentes (`*-fuente.webp`; los pedidos, en `tarjetas-en-gemini.json`). Slack suele mostrar la
    vista previa como una miniatura recortada al cuadrado del centro, así que el título y Angie
    tienen que entrar en los 630×630 del medio.

  Los textos de `/play` y `/music` están en `scripts/paginas-compartibles.mjs`, que el deploy usa
  para escribir `play.html` y `music.html` con un 200: con el 404 del fallback, las vistas previas
  no se arman. Una dirección nueva que se comparta se suma a `PAGINAS` ahí. Si cambia lo que muestra
  una tarjeta, hay que regenerarla.

- **Videos para compartir:** `npm run video -- music` o `npm run video -- play` graba un MP4 de
  1080p60 con el sonido del juego en `pruebas/videos/` (`--idioma es`, `--hoja` para una hoja de
  cuadros). Graba el sitio publicado, no el dev server: el bucket de la música solo deja bajarla a
  `damiansire.github.io`. Necesita Edge y un ffmpeg en `FFMPEG`; lo que pasa en cada video está en
  `VIDEOS`, en `scripts/video.mjs`.
