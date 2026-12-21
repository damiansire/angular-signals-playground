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

Elegidos de oído por Damian el 2026-12-17. La primera emisora es la que suena por defecto; la radio
pasa por las otras.

| Momento      | Dónde suena                                                 | Por defecto                      |
| ------------ | ----------------------------------------------------------- | -------------------------------- |
| `colina`     | La colina esperando, y el último cuadro (el epílogo)        | `colina-a`: la cajita de Angie   |
| `despedida`  | Desde que se toca para entrar hasta que Angie se vuelve luz | `despedida-c`: presentimiento    |
| `casa`       | Prólogo: las naves vuelven a casa                           | `casa-c`: cielo de regreso       |
| `anomalia`   | Prólogo: la anomalía las arrastra, con el minijuego         | `anomalia-c`: sin control        |
| `manual`     | El manual de a bordo                                        | `manual-b`: lo-fi para estudiar  |
| `caos`       | Prólogo: adentro, esquivando moléculas                      | `caos-b`: tormenta de partículas |
| `voz`        | Prólogo: la voz que contesta y los reclamos                 | `voz-c`: quién eres              |
| `armonia`    | Prólogo: Angie les enseña, y el árbol                       | `armonia-a`: el caos es orden    |
| `arco1`      | Capítulos 1 a 4: su cinemática y su hoja                    | `arco1-c`: guitarra y kalimba    |
| `arco2`      | Capítulos 5 a 8                                             | `arco2-c`: pulso de radio        |
| `arco3`      | Capítulos 9 a 11                                            | `arco3-a`: cuerdas del misterio  |
| `revelacion` | La revelación («Porque entré»)                              | `revelacion-c`: la espera        |
| `salida`     | La cinemática final, la huida                               | `salida-a`: huida en orquesta    |
| `nieve`      | `/music` cuando nieva (y en su radio, en Navidad)           | `nieve-b`: lo-fi navideño        |

Los golpes (momentos `sting-*` en `scripts/musica.json`, una sola toma, sin radio): `titulo` y
`cierre` de cada cinemática, `luz` cuando Angie se vuelve luz y `final` cuando el caos se vuelve
orden. Son los primeros 4,5 s de su toma, cortados por `scripts/musica-golpe.mjs`.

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
