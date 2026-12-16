# Música grabada

La música de fondo del juego se genera con Lyria (Gemini) y se elige de oído. Por qué grabada y no
sintetizada, y por qué hay una radio: [ADR 0032](./adr/0032-la-musica-de-fondo-es-grabada.md). Lo
que tiene que cumplir todo lo que suena sigue en [`sonido.md`](./sonido.md).

## Qué hay

| Archivo                                      | Qué es                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `scripts/musica.json`                        | Los prompts de cada toma, y las emisoras y el volumen de cada momento           |
| `scripts/musica.mjs`                         | Genera las tomas en `tmp/musica/candidatos/` (fuera de git)                     |
| `scripts/musica-bucle.mjs`                   | Convierte una toma en un bucle sin costura, masterizado a -20 LUFS              |
| `scripts/musica-emisoras.mjs`                | Arma los bucles de todas las emisoras en `public/musica/` y reescribe el índice |
| `public/musica/<toma>.<hash>.mp3`            | Un bucle por emisora; `bucles.json` dice de qué toma salió cada uno             |
| `src/app/integrada-vista/musica-emisoras.ts` | El índice que lee la app. Generado                                              |
| `src/app/integrada-vista/musica-de-fondo.ts` | Qué momento suena, los fundidos entre momentos y la emisora elegida             |
| `src/app/integrada-vista/musica-grabada.ts`  | Toca un bucle sobre la salida común: sin sonido espera, sin archivo calla       |
| `src/app/integrada-vista/radio/`             | La lógica de la radio que comparten las escenas, y sus estilos                  |

## Los momentos

| Momento  | Dónde suena                                          | Emisora por defecto (elegida por Damian, 2026-12-17) |
| -------- | ---------------------------------------------------- | ---------------------------------------------------- |
| `colina` | La colina esperando, y el último cuadro (el epílogo) | `colina-a`: el tema de Angie, cajita de música       |
| `manual` | El manual de a bordo, en el prólogo                  | `manual-b`: lo-fi muy suave                          |
| `arco1`  | Las hojas de los capítulos 1 a 4                     | `arco1-c`: guitarra acústica y kalimba               |
| `arco2`  | Las hojas de los capítulos 5 a 8                     | `arco2-c`: piano y cuerdas con pulso de radio        |
| `arco3`  | Las hojas de los capítulos 9 a 11                    | `arco3-a`: misterio con cuerdas graves y piano       |
| `salida` | La cinemática final, la huida                        | `salida-a`: orquesta épica pero cálida               |

Las cinemáticas de cada capítulo y la revelación no llevan música: tienen su propio sonido.

## Cómo se cambia o se suma un tema

1. Escribir o ajustar su prompt en `temas` de `scripts/musica.json`. Todo prompt lleva el bloque
   `comun`: sin voces, sin intro ni final, frases de cuatro compases, y el rango de 1 a 3,5 kHz
   despejado para que no tape las voces.
2. `node scripts/musica.mjs` dice cuántas tomas faltan y cuánto cuestan (0,08 USD cada una);
   `node scripts/musica.mjs --go` las genera. **Gasta crédito real: avisar antes.** Antes de dárselas
   a escuchar, pasarlas por Whisper para descartar voces coladas (las frases que Whisper inventa
   sobre música, como "Subtítulos realizados por…", no cuentan).
3. Escucharlas y elegir de oído. Claude no oye: la elección es de Damian.
4. Poner las elegidas en `momentos` de `scripts/musica.json` (la primera es la que suena por
   defecto) y correr `node scripts/musica-emisoras.mjs`. Para cada emisora, `musica-bucle.mjs` busca
   el tramo cuyo final suena como su comienzo, en frases enteras de cuatro compases del tempo real,
   y hornea un fundido del final al comienzo. El bucle lleva un segundo de su propia cola antes y un
   segundo de su cabeza después: el juego da la vuelta entre esos dos puntos, y la costura sigue
   continua aunque el decodificador de mp3 de un navegador corra las muestras unos milisegundos.
   Las emisoras que no cambiaron no se rehacen, y los mp3 que ya nadie usa se borran.

Necesita un ffmpeg en `FFMPEG` y las claves de `claves` en `scripts/musica.json` (las mismas de las
voces, [`voces.md`](./voces.md); nunca `GEMINI_API_KEY_5`, cuyo proyecto no tiene facturación).
