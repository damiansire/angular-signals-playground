import type { SalidaDeAudio } from '../libs/sonido';
import { musicaDeFondo } from './musica-de-fondo';
import type { Musica } from './musica-del-presentimiento';

/**
 * Music to study by while the ship's manual is open (asked for by Damian on 2026-11-11: the
 * anomaly's hum "is tiring"). Slow and even, with no tune that sticks, in F major: a change of mood
 * without changing worlds, next to the D minor of everything else. It is a recorded loop
 * (docs/musica.md); the radio can change it to another station.
 */
export function tocarManual(salida: () => SalidaDeAudio | null): Musica {
  const musica = musicaDeFondo(salida);
  musica.tocar('manual');
  return { apagar: (sale) => musica.soltar('manual', sale) };
}
