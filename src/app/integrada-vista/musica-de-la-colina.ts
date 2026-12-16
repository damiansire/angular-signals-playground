import type { SalidaDeAudio } from '../libs/sonido';
import { musicaDeFondo } from './musica-de-fondo';
import type { Musica } from './musica-del-presentimiento';

/**
 * The hill's music, while Angie waits on her rock for someone to come in: Angie's theme, a
 * melancholic lullaby with a music box, in D minor like the farewell that follows, so going from
 * one to the other does not sound like a cut. It is a recorded loop (docs/musica.md); the radio can
 * change it to another station.
 */
export function tocarColina(salida: () => SalidaDeAudio | null): Musica {
  const musica = musicaDeFondo(salida);
  musica.tocar('colina');
  return { apagar: (sale) => musica.soltar('colina', sale) };
}
