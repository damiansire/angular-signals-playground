# Efectos de sonido grabados

Los efectos del juego son grabaciones CC0, elegidas de oído por Damian sobre la escena real
(2026-12-17). Por qué y qué quedó sintetizado: [ADR 0036](./adr/0036-los-efectos-de-sonido-son-grabados-cc0.md).

## Qué hay

| Archivo                                              | Qué es                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------- |
| `scripts/efectos.json`                               | De qué fuente sale cada efecto, cuánto dura, su volumen y si es bucle |
| `scripts/efectos.mjs`                                | Corta cada efecto en `public/efectos/` y reescribe el índice          |
| `public/efectos/<efecto>.<hash>.mp3`                 | Un recorte por efecto                                                 |
| `src/app/integrada-vista/efectos-grabados-indice.ts` | El índice que lee la app. Generado                                    |
| `src/app/integrada-vista/efectos-grabados.ts`        | Toca un efecto, o dice que no estaba listo para usar el sintetizado   |

## Los efectos

| Dónde             | Efectos                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------- |
| La caída de Angie | `aplasta`, `salta`, `brillo` (se vuelve estrella), `chispa`, `viento` (bucle), `aterriza` |
| La radio del sol  | `estatica` (bucle), `chasquido`, `dial`, `onda`                                           |
| El prólogo        | `zumbido` (bucle), `tiron`, `vuelta`, `pop`, `disparo`, `pff`, `salto`, `bala`, `choque`  |
| Las cinemáticas   | `toque`, `beat`, `transmision`                                                            |

## De dónde salen (todo CC0)

- **Kenney** (https://kenney.nl, CC0; dar crédito no es obligatorio): los paquetes _Sci-Fi Sounds_,
  _Impact Sounds_, _Interface Sounds_ y _Digital Audio_. En `scripts/efectos.json` empiezan con `k-`
  y el nombre del paquete.
- **BigSoundBank** (https://bigsoundbank.com, CC0): empiezan con `cc0-s` o `cc0-bsbs` y el número del
  sonido; el archivo original es `https://bigsoundbank.com/UPLOAD/bwf-en/NNNN.wav`.
- **OpenGameArt** (CC0): `cc0-teleport` (_Spell sounds_) y `cc0-movingshield_sound` (_Seamless
  Energy Emission Loop_).

Las fuentes no van a git: se bajan a `tmp/efectos/` y se pasan a WAV en `tmp/efectos/plano/`.

## Cómo se cambia un efecto

1. Elegir la fuente nueva, CC0 y de oído (Claude no oye: Earshot puede proponer candidatos).
2. Ponerla en `fuente` de ese efecto en `scripts/efectos.json`, con su `dura` y su `volumen`; un
   sonido que dura lo que la escena lleva `"sostenido": true` y se corta como bucle, con un segundo
   de cruce del final sobre el comienzo.
3. `node scripts/efectos.mjs` (con un ffmpeg en `FFMPEG`).
