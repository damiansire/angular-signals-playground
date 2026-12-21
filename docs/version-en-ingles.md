# Versión en inglés

Evaluación del 2026-12-21. El pedido: una versión en inglés con la misma calidad y el mismo
rendimiento que la de hoy, compilada aparte, para que la app no elija el idioma mientras corre.

**Estado (2026-12-21):** hechos los pasos 1 a 3 del orden de abajo. Los 1.280 textos están
traducidos en `src/locale/messages.en.json` y la pantalla de inicio en español ofrece «English». Las
voces en inglés están grabadas hasta el capítulo 2 (149 de 179): el prólogo, y las cinemáticas y el viaje de los capítulos 1 y 2. Faltan el lore, la colina y 17 líneas del manual, que siguen con los blips hasta que haya cupo. Cómo quedó, en
[Implementación](#implementación) y [Traducción](#traducción); lo que sigue, en
[Próximos pasos](#próximos-pasos).

## Decisión de arquitectura

Se usa la traducción en la compilación de Angular (`@angular/localize`): cada traducción se escribe
adentro del código al compilar, así que salen dos sitios:

- `/angular-signals-adventure/`: español, el idioma de origen, con `subPath: ''`.
- `/angular-signals-adventure/en/`: inglés.

No se carga ningún diccionario en el navegador, ninguna función elige el texto y cada versión pesa
lo mismo que hoy. El idioma se elige con un link y, opcionalmente, con un script mínimo en
`index.html` que manda a `/en/` según `navigator.language` en la primera visita. El progreso en
`localStorage` se comparte porque es el mismo origen.

**`$localize` en todos lados, también en los guiones, y nunca `i18n` en los templates** (ver
[Rendimiento](#rendimiento)), con el `id` de cada línea de los guiones como id de la
traducción (`` $localize`:@@casa-volver:…` ``). Así quién habla, el orden y los tiempos siguen en un
solo archivo, y la traducción es solo texto. Se descartó copiar cada guion a un `.en.ts`: es más
cómodo para leer, pero duplica la estructura, y las dos copias terminan separándose.

`i18nMissingTranslation: "error"`: el build falla si un texto no tiene su versión en inglés.

## Qué hay que traducir (medido el 2026-12-21)

| Qué                                                                 | Cuánto                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Texto visible                                                       | unos 800 textos en unos 150 archivos, entre 5.000 y 6.000 palabras              |
| Guiones con voz (prólogo, cinemáticas, viaje, manual, lore, colina) | la mitad de esas palabras, 351 líneas                                           |
| Voces grabadas                                                      | 351 mp3 (7,2 MB), hay que generarlos de nuevo en inglés                         |
| Código que se muestra en los desafíos                               | tiene comentarios en español (p. ej. `// nadie lo apaga`)                       |
| Lo que se ve al compartir un link                                   | `src/index.html`, `scripts/paginas-compartibles.mjs` y 3 tarjetas JPG con texto |

Dónde está la mayor parte: `integrada-vista/cinematicas/cinematicas-datos.ts`, `guion-del-viaje.ts`,
`prologo-guion.ts`, `prologo-anomalia.ts`, `lore-inicial/`, `guion-del-manual.ts`,
`operadores-del-prologo.ts`, `integrada-vista.component.html`, `signals/level-*/` (tarjetas
`concept`/`action`/`observe` y demos), `signals/signals-routes-tree.ts`, `libs/manipulable-challenge.ts`,
`components-draw/mascota-viva`, `practice/cart`. Los `escena-NN.component.ts` de las cinemáticas
casi no tienen texto: su diálogo está en `cinematicas-datos.ts`.

Hoy no hay nada preparado: ningún `i18n` ni `$localize`, y `<html lang="es">` está fijo.

## Lo que ya ayuda

- **Los tiempos salen solos.** Cada reloj usa la duración de su mp3 según el índice generado
  `voces-grabadas.ts`. Con un índice por idioma (cambiado en la compilación, p. ej. con
  `fileReplacements` en la configuración `en`), el inglés queda sincronizado sin tocar coreografía.
- **Los anchos se calculan con el largo del texto** (fichas del manual en `escena-vivo`,
  `escena-arbol` y `escena-costo`), y hay controles que avisan si una línea no entra
  (`MAX_COLUMNAS_CAJA` en `prologo-guion.ts`, `SHAPE.maxCodeCols` en `manipulable-challenge.ts`).
  Tienen que correr también contra el inglés.
- **`npm run escenas`** puede sacar las capturas de las dos versiones para revisar globos y cortes.

## Lo que cuesta

1. **Calidad de la traducción.** Hay humor y voz de personaje. Claude hace el primer borrador, pero
   los diálogos los revisa Damian antes de grabar voces. 51 líneas de `cinematicas-datos.ts` tienen
   el salto de línea puesto a mano para el globo, y hay que repensarlo en inglés.
2. **Voces.** Unos 351 pedidos de Gemini TTS: entran en el cupo de un día de las 4 claves, pero ese
   cupo se comparte con `japanise-game` (ver `docs/voces.md`). Hay que elegir voz o estilo en inglés
   por personaje en `scripts/voces.json`, adaptar `scripts/voces.mjs` para que lea los textos en
   inglés y escriba su propio índice, y escucharlas. **Gasta crédito real: no se genera sin el OK de
   Damian.** El estilo de grupo que hoy pide decir en inglés las palabras de programación deja de
   hacer falta en la versión en inglés.
3. **Mantener las dos iguales.** Cada texto nuevo o cambiado lleva su versión en inglés y, si tiene
   voz, una voz nueva. El build obliga a que exista la traducción, no a que esté buena.
4. **GitHub Pages.** Solo usa el `404.html` de la raíz: hace falta que los links directos a
   `/en/...` anden igual (p. ej. que el 404 detecte el prefijo `/en/` y redirija a ese index).
   `play.html` y `music.html` necesitan su versión en inglés con tarjetas propias
   (`docs/tarjeta-social/`). `public/` (40 MB de música y efectos) se copiaría dentro de `/en/`: el
   tamaño no es un problema para Pages, pero se sube dos veces.
5. **Tests.** 44 de 151 specs revisan texto. Siguen pasando porque corren en el idioma de origen,
   pero el setup de los tests tiene que cargar `@angular/localize/init`. `scripts/guion.mjs` y
   `gate:prosa` leen las fuentes en español y no deberían romperse, pero hay que confirmarlo.

## Esfuerzo aproximado

| Paso                                                                                                 | Tiempo                               |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------ |
| Base: localize, `angular.json`, deploy, 404, páginas para compartir, selector de idioma, `voces.mjs` | 1–2 días                             |
| Marcar los ~800 textos, en commits chicos por área (scopes de `AGENTS.md`)                           | 2–3 días                             |
| Borrador de traducción de Claude, más la revisión de los diálogos por Damian                         | lo de la revisión es lo que más pesa |
| Voces en inglés y escucharlas                                                                        | 1 día de cupo, más la escucha        |
| Revisión visual de las dos versiones con `npm run escenas`                                           | 1–2 días                             |

En total, una o dos semanas de trabajo, y desde ahí cada cambio de texto se hace dos veces.

## Orden sugerido

1. Base sin traducir nada: `@angular/localize`, configuración `en` con traducciones vacías o en
   español, deploy con las dos carpetas, 404, selector. Probar que `/en/` anda en Pages.
2. Marcar texto por área, de a un commit por área, con la versión en español intacta (los tests y
   el gate tienen que seguir verdes en cada paso).
3. Traducir: primero la interfaz y las páginas, después los guiones para que Damian los revise.
4. Voces en inglés, con el OK de Damian para gastar crédito.
5. Tarjetas para compartir en inglés, capturas con `npm run escenas` de las dos versiones y pasada
   de `DESIGN-CHECKLIST.md`.

## Implementación

### Dos builds, uno por idioma

`npm run build` corre `ng build` (español, `localize: ["es"]`, en `dist/angular-examples/`) y
`ng build -c production,en` (inglés, `localize: ["en"]`, en `dist/angular-examples-en/en/`). El deploy
y CI los corren a la vez y el deploy copia `en/` adentro del sitio. Se descartó compilar una sola vez
con `localize: true`, porque `fileReplacements` se aplica por build y no por idioma:

- `src/app/integrada-vista/voces-grabadas.en.ts` reemplaza al índice de voces. Hoy está vacío, así que
  en inglés cada línea cae en los blips (o queda muda en el viaje) y su reloj la mide por sus palabras.
- `src/app/libs/esta-version.en.ts` reemplaza a `esta-version.ts`: de dónde se leen la música, los
  efectos y los datos (`recursos`), el link al otro idioma y si se ofrece.

Con un solo build, eso tendría que viajar en `messages.en.json` como strings (ruta y duración de cada
voz) que se parsean al cargar. Los dos builds suman unos 15 s de CI si van uno tras otro; en paralelo,
el par tarda 19 s en esta PC, contra 11 s del build en español solo.

### Recursos y direcciones

- **`public/` está una sola vez**, en la raíz. El build en inglés solo copia los favicons, y lee
  música, efectos y datos desde `../` (`ESTA_VERSION.recursos`), así no se baja dos veces ni pierde la
  caché. Sus voces irán en `en/voces/`: el índice en inglés ya las busca relativas a su `<base href>`.
- **Cada ruta que el router conoce tiene su `index.html`** en los dos idiomas: `play.html` y
  `music.html` con su tarjeta, y `cine/<n>.html` y `practica/carrito.html` como copia simple
  (`scripts/paginas-compartibles.mjs`; un test exige que cada ruta de `app.routes.ts` esté cubierta).
  Así ningún link directo pasa por el `404.html`, que queda solo para direcciones desconocidas. Bajo
  `en/`, el script en línea de `src/index.html` las manda al inicio en inglés, donde el router las
  habría mandado igual. Ninguna otra entrada redirige.
- **El selector de idioma** es un `<a href>` común junto al parlante de la pantalla de inicio. Lleva a
  la misma dirección en la otra versión. En español queda oculto en producción
  (`ESTA_VERSION.ofrecerLaOtra`) hasta que el inglés esté traducido; en desarrollo se ve siempre. No se
  sumó la detección por `navigator.language`: con el inglés sin traducir, mandaría a la gente al
  español con otra dirección.

### Cómo están marcados los textos

- **Guiones:** cada `txt` es `` $localize`:@@<id>:…` `` con el id de su línea, el mismo de su voz
  (`scripts/ids-de-los-guiones.test.mjs` lo comprueba con las 341 líneas). Las constantes que
  comparten la colina y el prólogo (`intercambio-del-sol.ts`, `pensamientos-de-la-colina.ts`) llevan
  el id de la línea que las dice.
- **Interfaz:** cada componente tiene `protected readonly textos = { … }` como primer miembro, con
  claves que dicen lo que dice la pantalla, en el orden del template. Un texto con datos es una
  función con placeholders (`` (n: number) => $localize`Quedan ${n}:cuantas: monedas` ``). Uno con
  un elemento adentro es un solo mensaje partido con `partes`/`HUECO` (`src/app/libs/textos.ts`). Los
  datos, sistemas y constantes que ya vivían en TypeScript llevan su `$localize` donde estaban.
- **`gate:prosa`** sigue midiendo lo mismo: escribe los `textos` del componente en su template antes
  de contar (`textosDe`/`conTextos`). Las 46 pantallas dan hoy exactamente lo mismo que en `master`.
- **`src/locale/messages.en.json`** tiene los 1.244 textos, todos todavía en español.
  `npm run traducciones` lo pone al día: agrega lo nuevo como copia del español y saca lo que ya no
  existe. Sin eso, el build en inglés falla.
- Los scripts que leen los guiones (`voces.mjs`, `guion.mjs`) cargan `@angular/localize/init` y
  reciben el mismo español: `node scripts/voces.mjs` da «faltan 0» en los seis grupos, así que el
  texto de las 340 líneas con voz no cambió ni un byte.

### Verificación del español

El texto visible (`innerText`) y los `title`/`aria-label`/`alt`/`placeholder` de las 85 escenas de
`npm run escenas` dan igual que en `master`. La única diferencia es el link «English», que solo
aparece en desarrollo. CI completo en verde: lint, formato, gate de prosa, 49 tests de scripts,
1.864 specs y los dos builds.

## Rendimiento

Lo primero de la versión en inglés (pedido de Damian del 2026-12-21): **cero costo al correr**.
Nada de diccionarios ni condiciones por idioma, `public/` una sola vez y ninguna redirección de más.

**Por qué no hay `i18n` en los templates.** El primer marcado usó `i18n`/`i18n-*` en unos 400 textos de
los templates. Eso trae el runtime de i18n de Angular, que además procesa cada mensaje la primera vez
que se crea su template:

| `main-*.js` del build en español           | bytes   |
| ------------------------------------------ | ------- |
| `master`                                   | 734.265 |
| con `i18n` en los templates                | 747.297 |
| mismos textos, sin `i18n` en los templates | 734.505 |
| como quedó (`textos` + `$localize`)        | 736.363 |

`$localize` en TypeScript se reemplaza por el texto al compilar y no deja nada. Un detalle de esbuild:
un `` $localize`…` `` suelto en un módulo cuenta como llamada y no se descarta aunque no se use, ni
con `/* @__PURE__ */`. Por eso los textos van dentro de funciones o de objetos que alguien usa.

**El bundle inicial del español, comparado con `master`:**

- `main` crece +2,1 kB, por los objetos `textos` y los bindings que reemplazan al texto fijo.
- Aparece un `polyfills` de 2,2 kB: los datos de locale de `es`, que Angular pide con `LOCALE_ID` en
  `es` (los usan los pipes de fecha). Antes `LOCALE_ID` era `en-US`; con lo que muestra la app, la
  salida es la misma.

El inglés no tiene ese archivo (`en` viene en el core) ni el índice de voces, así que su `main` pesa
709.965 bytes. En `/en/` no hay rama por idioma: lo único que depende del idioma son los dos
archivos que cambia `fileReplacements`. Hasta que se traduzca, el texto en español del bundle
inglés es la copia de `messages.en.json`.

**Carga en Chromium headless** (servidor local sin gzip, 9 cargas sin caché, mediana, hasta 3 s
después de `load`):

| URL           | transferido | JS       | `load`     | FCP    |
| ------------- | ----------- | -------- | ---------- | ------ |
| `master`, `/` | 986,1 KB    | 835,7 KB | 245 ms     | 224 ms |
| ahora, `/`    | 992,4 KB    | 841,3 KB | 183–246 ms | 224 ms |
| ahora, `/en/` | 964,5 KB    | 813,4 KB | 244 ms     | 224 ms |

El español baja +6,3 KB (0,6 %; con el gzip de Pages, unos 2 KB) y los tiempos quedan dentro del
ruido. El sitio publicado pasa de 46 MB a 49 MB: `en/` suma solo su JS.

## Traducción

Borrador de Claude del 2026-12-21, en seis tandas con un glosario común (nombres, metáforas e
identificadores de código iguales en todo el juego). Los diálogos todavía los tiene que revisar
Damian: la hoja con las 179 líneas con voz hasta el capítulo 2 se arma con español e inglés lado a
lado antes de grabar.

- **Controles en inglés:** `scripts/ingles.test.mjs` carga las traducciones en el `$localize` de
  Angular y corre sobre el inglés las mismas reglas que los specs corren sobre el español: palabras,
  renglones y columnas de cada línea, las cajas del prólogo, las cinemáticas y la forma de cada
  desafío. `npm run traducciones -- --check` frena una traducción que pierda o cambie un
  placeholder.
- **Sin español en `/en/`:** el bundle en inglés solo conserva nombres de clases, ids y un error
  interno. Las 85 escenas en inglés no tienen ningún texto que desborde su caja y que en español no
  desborde.
- **Lo que quedó como decisión:** los precios del carrito siguen en pesos con formato `es-AR`;
  «Quien lee, avisa» quedó como título «Whoever Reads, Notifies» y como línea «Readers get told»;
  la voz de cada personaje en inglés se eligió por su descripción (`idiomas.en` en
  `scripts/voces.json`) y falta escucharla.

## Próximos pasos

1. **Revisar la traducción** con Damian, empezando por los diálogos con voz.
2. **Detectar traducciones viejas.** Un texto con id propio (los guiones) puede cambiar en español sin
   que el build lo note. Conviene que `traducciones.mjs` guarde de qué español salió cada traducción
   y avise cuando cambió.
3. **Terminar las voces en inglés hasta el capítulo 2** (Damian dio el OK el 2026-12-21; ese día
   salieron 149 de 179 antes de que las 4 claves se quedaran sin cupo):
   `FFMPEG=<ffmpeg> node scripts/voces.mjs --idioma en --hasta-capitulo 2 --go` genera las 30 que
   faltan en `public-en/voces/` y reescribe `voces-grabadas.en.ts`. Sin `--go` dice cuántas faltan.
   Las voces de cada personaje se eligieron por su descripción (`idiomas.en` en
   `scripts/voces.json`): falta escucharlas. Del capítulo 3 en adelante, otro OK de Damian.
4. Si se quiere, sumar la detección por `navigator.language` como script en línea mínimo, solo en
   la primera visita.
5. Los textos de `<noscript>` en inglés y la pasada de `DESIGN-CHECKLIST.md` con `npm run escenas`
   contra `npm run start:en`.

Las tarjetas para compartir en inglés ya están (2026-12-21): dos ilustraciones que eligió Damian,
`tarjeta-en.jpg` (`/en/` y `/en/play`) y `tarjeta-musica-en.jpg` (`/en/music`), recortadas a 1200×630
desde sus fuentes en `docs/tarjeta-social/`. El español sigue con sus capturas.
