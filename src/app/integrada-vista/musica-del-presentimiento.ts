import { musicaDeFondo } from './musica-de-fondo';

/**
 * The music of Angie's farewell on the hill: calm, but with something coming. It plays from the
 * touch (the browser opens audio only with a gesture) until night falls. The thoughts are passed by
 * whoever watches, so there is no schedule: the theme runs on through both of them and, when she
 * turns into light, a rising sting takes over while the theme fades out (ADR 0032).
 */

/** The farewell's moments: the two thoughts and turning into light. */
export type FaseDelPresentimiento = 'presiente' | 'decide' | 'luz';

/** From turning into light until night falls and the prologue arrives, in seconds. */
export const HASTA_LA_NOCHE = 5;

export interface Musica {
  /**
   * Fades it out over `sale` seconds: when a scene leaves, or when the farewell is interrupted.
   */
  apagar(sale?: number): void;
}

/** The farewell's recorded theme; the radio can change it to another station. */
export function tocarDespedida(): Musica {
  const musica = musicaDeFondo();
  musica.tocar('despedida');
  return { apagar: (sale) => musica.soltar('despedida', sale) };
}
