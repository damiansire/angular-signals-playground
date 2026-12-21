# Voces de Gemini

El lore, el prólogo, las cinemáticas, las hojas del viaje y la charla de la colina hablan con voces
grabadas de Gemini TTS. Por qué se generan antes y no en vivo:
[ADR 0022](./adr/0022-el-prologo-habla-con-voces-grabadas.md); cómo se sumó el resto de la app y
por qué hay varias claves: [ADR 0023](./adr/0023-toda-la-app-habla-con-voces-grabadas.md).

## Qué hay

| Archivo                                     | Qué es                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| `scripts/voces.json`                        | Modelo, claves, grupos, acento elegido, voz y estilo de cada personaje   |
| `scripts/voces.mjs`                         | El generador                                                             |
| `public/voces/<grupo>/<id>.<hash>.mp3`      | Una voz por línea. El hash cambia si cambia el texto, la voz o el estilo |
| `src/app/integrada-vista/voces-grabadas.ts` | El índice que lee la app (id → archivo y duración). Generado             |

Los grupos y de dónde sale su texto (no se copia a mano):

| Grupo     | Guion                                                      | Id de cada línea                         |
| --------- | ---------------------------------------------------------- | ---------------------------------------- |
| `prologo` | `src/app/integrada-vista/prologo-guion.ts`                 | el `id` de la línea                      |
| `cine`    | `src/app/integrada-vista/cinematicas/cinematicas-datos.ts` | el `id` de la línea                      |
| `viaje`   | `src/app/integrada-vista/guion-del-viaje.ts`               | `idDeLineaDelViaje(pagina, momento)`     |
| `manual`  | `src/app/integrada-vista/guion-del-manual.ts`              | `idDeLineaDelManual(pagina, momento, i)` |
| `colina`  | `src/app/integrada-vista/pensamientos-de-la-colina.ts`     | el `id` de la línea                      |
| `lore`    | `src/app/integrada-vista/lore-inicial/lore-guion.ts`       | el `id` de la línea                      |

Un grupo puede sumarle un estilo a todas sus líneas (`grupos` en `voces.json`): las cinemáticas y el
viaje dicen en inglés las palabras de programación, y los pensamientos de la colina se dicen para
adentro, casi en un susurro. Si una palabra se lee mal, `pronunciar` le da a Gemini otra forma de
escribirla para esa línea, sin tocar lo que se ve en pantalla.

## Cómo se usa

Hacen falta las claves de `claves` en `voces.json` (variables de entorno; en Windows el script
también las busca en las variables de usuario) y un ffmpeg en `FFMPEG`. Cada clave es de un
proyecto de Google Cloud distinto, con su propio cupo. Hoy son cuatro: `GEMINI_API_KEY_5` salió de
`claves` el 2026-12-18, porque `cuebook-2f1c8` no tiene facturación desde el 2026-12-12 y con el
nivel gratuito sus voces no cuentan como pagas. Queda en la tabla para saber de quién es:

| Variable           | Proyecto                                 | Nombre de la clave               |
| ------------------ | ---------------------------------------- | -------------------------------- |
| `GEMINI_API_KEY_2` | `angular-signals-playground`             | `angular-signals-playground-tts` |
| `GEMINI_API_KEY_3` | `angular-signals-voces-2`                | `angular-signals-voces-2-tts`    |
| `GEMINI_API_KEY_4` | `angular-signals-voces-3`                | `angular-signals-voces-3-tts`    |
| `GEMINI_API_KEY`   | `TTS-Voz` (`gen-lang-client-0098437358`) | `Gemini-Claude-Skill-Voz-2`      |
| `GEMINI_API_KEY_5` | `cuebook-2f1c8`                          | `japanise-game-voces`            |

`japanise-game` usa las cinco y los videos en japonés usan `GEMINI_API_KEY`, así que las 500 voces
por día se reparten entre los tres.

Las claves nunca se imprimen ni se escriben en un archivo.

```bash
node scripts/voces.mjs               # qué falta y cuántos pedidos gastaría; no gasta nada
node scripts/voces.mjs --go          # genera lo que falta, reescribe el índice y borra lo viejo
node scripts/voces.mjs --muestras    # las líneas de "muestras" con cada acento, en pruebas/voces/
node scripts/voces.mjs --indice      # solo reescribe el índice con los mp3 que ya están
```

- **Gasta crédito real.** El cupo del modelo es de 100 pedidos cada 24 horas corridas por proyecto
  de Google Cloud (se va liberando de a poco, no de golpe) y 10 por minuto. El script corre un
  trabajador por clave sobre la misma cola, cada uno espera 7 s entre pedidos, y el que recibe un
  429 se detiene y deja seguir a los demás. Lo generado no se pierde: la próxima corrida sigue
  desde lo que falta.
- Cambiar una voz o un estilo en `voces.json` regenera todas las líneas de ese personaje.
- Después de generar, correr `npm run format:check` (el script ya formatea el índice) y probar con
  sonido lo que cambió.

## Tempo sin regenerar

Una voz que suena lenta se acelera; no se regenera (lecciones L10: en El Borrador se pasó la misma
toma a 1,35× y no costó crédito). Un grupo de `voces.json` puede declarar `tempo` (por ejemplo,
`1.2`) y `pausaMaxima` (en segundos, `0.25` si falta):

```bash
node scripts/voces.mjs --tempo-muestras lore                      # 1, 1.15, 1.2 y 1.25, en pruebas/voces/
node scripts/voces.mjs --tempo-muestras lore --tempos 1.1,1.3     # otros tempos
node scripts/voces.mjs --indice                                   # con el tempo ya puesto en voces.json
```

- La toma de Gemini no se toca: es la fuente. La app toca una copia hecha a partir de ella,
  `<toma>.t120.mp3`, con `atempo` (más rápida sin cambiar el tono) y con cada pausa interna de más
  de `pausaMaxima` acortada a eso. Las pausas se buscan con `silencedetect` a −38 dB y se corta su
  centro: el filtro `silenceremove` de ffmpeg 6 casi no las acortaba.
- `--indice` hace la copia si falta y el índice apunta a ella, con su duración: el reloj de cada
  escena se acorta solo. La toma y su copia se quedan las dos; la limpieza no borra ninguna.
- `--tempo-muestras` junta todas las líneas del grupo en orden, a cada tempo, con 0,44 s entre una y
  otra (el respiro del narrador desde el 2026-12-18), para comparar de oído en una sola escucha. No
  pide nada a Gemini.
- **El lore, 2026-12-18:** las muestras están en `pruebas/voces/lore-tempo-*.mp3` (32,7 s de voz a
  1×; 28,0 a 1,15×; 26,9 a 1,2×; 25,8 a 1,25×). El tempo puesto es **1,15×**, elegido de oído por Damian el 2026-12-18,
  y queda en `"tempo"` del grupo `lore` en `voces.json`.

## Cómo suena en la app

`sonido().precargar()` baja los mp3 antes de que hagan falta (si el sonido está apagado, recién
cuando lo prenden): el prólogo y cada cinemática al montarse, el viaje al llegar a una hoja y la
colina mientras suena la radio.

- **Prólogo, cinemáticas y colina:** `sonido().hablar(quien, texto, ventana, archivo)` usa la
  grabación si ya está lista y entra en la ventana; si no, los blips de ese personaje. El reloj
  (`armarReloj`) usa la duración del índice, así la línea queda en pantalla mientras se dice. La
  colina dice la charla con el sol con las voces de `dentro-caotico` y `voz-supongo` del prólogo.
- **Pensamientos de la colina** ("Así que… Ellos ya están aquí…" y "Así que… La hora ha
  llegado…"): `sonido().decirGrabada(archivo)`, sin blips de respaldo (un pensamiento con blips se
  oiría dicho en voz alta). El globo no se pasa solo antes de que termine su voz.
- **Hojas del viaje:** `sonido().decirGrabada(archivo)` arranca la voz cuando aparece la línea
  (llegada o resuelta) y la corta cuando llega otra o la hoja se va. No hay blips de respaldo: sin
  voz, la línea es muda como antes.

## Voces

| Personaje   | En el guion      | Voz (neutro)          |
| ----------- | ---------------- | --------------------- |
| Capitán     | `cap`            | `es-419-podcaster-3`  |
| Nave A      | `naveA`          | `es-419-assistant-1`  |
| Nave B      | `naveB`          | `es-419-assistant-9`  |
| Exploradora | `nave4`          | `es-419-commercial-6` |
| Angie       | `voz`, `mascota` | `es-419-commercial-6` |
| Narrador    | `narrador`       | `es-419-csagent-9`    |
| Niño        | `nino`           | `es-419-commercial-8` |
| Remache     | `remache`        | `es-419-tutor-3`      |

La voz del narrador del lore la eligió Damian de oído entre cuatro muestras (2026-12-18). No tiene
que parecerse a la de Angie: quemaría el twist. `--grupo lore` con `--go` genera y limpia solo ese
grupo, para no gastar en líneas que otra sesión todavía está escribiendo.

La voz del niño de la flota (epílogo) es provisoria: no hay voces de chicos, y `commercial-8` salió de
cuatro muestras de su línea que Damian todavía no escuchó (2026-12-21), en
`pruebas/voces/nino/`. Si elige otra, cambiarla en `voces.json` regenera solo `ep-manual`.

La exploradora habla con la voz de Angie (T7), por eso comparten `commercial-6`.

La de Remache (capítulos 1 y 2) la eligió Claude el 2026-12-21, cuando Damian pidió terminar las
voces sin pasar por muestras: `tutor-3` es la voz femenina más grave y de más edad del catálogo
(56 años), y no se parece a la de la tripulación ni a la de Angie. Si Damian elige otra, cambiarla en
`voces.json` regenera solo sus 13 líneas.

La lista de voces de un idioma (no gasta cupo):
`GET https://generativelanguage.googleapis.com/v1beta/voices?language_code=es-419&page_size=200`
con el encabezado `x-goog-api-key`. En `es-419` hay voces argentinas y mexicanas; en `es-ES`,
castellanas.
