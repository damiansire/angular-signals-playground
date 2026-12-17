/**
 * How the mascot moves with music in her headphones: she does not dance for anyone, she follows it
 * for herself, in place. She nods on each beat, sways a little every half bar with her head ahead
 * of her body, taps the beat with one foot and then the other, and on the first beat of the bar her
 * brows go up. Each beat moves targets and adds impulses: her springs do the rest, so a touch in the
 * middle adds up instead of cutting the move.
 */

/** Los muelles de la mascota que se mueven con la música. */
export type ParteQueEscucha =
  'aplastar' | 'giro' | 'torcer' | 'x' | 'cara' | 'brazoR' | 'foco' | 'piernas' | 'cejas';

export interface Movida {
  /** Adónde va cada parte en este tiempo: la pose del medio compás. */
  readonly destinos: Readonly<Partial<Record<ParteQueEscucha, number>>>;
  /** Lo que se suma a la velocidad: el golpe del pulso. */
  readonly impulsos: Readonly<Partial<Record<ParteQueEscucha, number>>>;
}

/** Tiempos por compás. */
export const TIEMPOS = 4;

/**
 * Un tiempo, a 75 por minuto: el compás entero (3,2 s) dura lo mismo que el latido de las ondas de
 * los auriculares, así lo que se ve y lo que ella oye van juntos. A 100 por minuto (600 ms) se veía
 * demasiado rápida (Damian, 2026-12-17).
 */
export const TIEMPO_MS = 800;

/** El primero del compás pesa más: es el que se siente en el cuerpo. */
const CABECEO = 1.5;
const CABECEO_FUERTE = 2.4;

/** La movida del `tiempo`-ésimo tiempo desde que empezó a escuchar. */
export function movidaDelTiempo(tiempo: number): Movida {
  const enCompas = ((tiempo % TIEMPOS) + TIEMPOS) % TIEMPOS;
  const primero = enCompas === 0;
  // Se mece cada medio compás: dos tiempos hacia un lado, dos hacia el otro.
  const lado = enCompas < TIEMPOS / 2 ? 1 : -1;
  // El pie que marca cambia en cada tiempo.
  const pie = tiempo % 2 === 0 ? 1 : -1;
  return {
    // Dancing in place: her feet stay where they are. Sliding side to side and leaning 4° she went
    // everywhere, and it looked odd; the beat is in the nod, the foot and the hand.
    destinos: {
      giro: 1.5 * lado,
      torcer: -0.6 * lado,
      cara: 5 * lado,
      // La mano libre acompaña el vaivén; la de la idea la sostiene, y la idea se hamaca sola.
      brazoR: lado === 1 ? -22 : 4,
    },
    impulsos: {
      aplastar: primero ? CABECEO_FUERTE : CABECEO,
      piernas: 46 * pie,
      foco: 70 * lado,
      ...(primero ? { cejas: -130 } : {}),
    },
  };
}
