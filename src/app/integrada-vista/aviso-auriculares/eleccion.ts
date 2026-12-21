import { DESDE_LA_ELECCION, cieloA } from '../planeta/rutina';

/**
 * The choice on Angie's little planet: music to code on the side of the day, the adventure on the side
 * of the night. It is the planet of `planeta/`, at its size and with her standing on a place of her
 * day, so choosing the music goes on there without a cut.
 *
 * What comes out of her hands is drawn from between her feet, in units of which she is 464 tall.
 */

export type Opcion = 'musica' | 'aventura';

/** How far the planet has turned under her while she waits. */
export const GRADOS_DE_LA_ELECCION = DESDE_LA_ELECCION.grados;
/**
 * How far it turns for the adventure: away from her house, until the stone comes up beside her. It is
 * the one on the hill, where she is about to fall.
 */
export const GRADOS_DE_LA_NOCHE = 284;

/** What the night takes to cover the planet, or to leave it, and the planet to turn. */
export const GIRO_MS = 1400;
/** From choosing the music to the planet's own screen: the night is gone and she is at her size. */
export const AL_PLANETA_MS = 1250;
/** When she hops, and her lamp goes back to its hand. */
export const SALTO_AL_PLANETA_MS = 260;

/** Where the sun of `planeta/` is when she gets there: how far right and how far down its arc. */
const ANGULO_DEL_SOL = (cieloA(DESDE_LA_ELECCION.hora).sol * Math.PI) / 180;
export const SOL_DE_LA_LLEGADA = {
  x: +Math.sin(ANGULO_DEL_SOL).toFixed(4),
  y: +(1 - Math.cos(ANGULO_DEL_SOL)).toFixed(4),
};
export const ALBA_DE_LA_LLEGADA = +cieloA(DESDE_LA_ELECCION.hora).alba.toFixed(3);

type Punto = readonly [x: number, y: number];
type Curva = readonly [Punto, Punto, Punto, Punto];

export interface PuntoDeLaCurva {
  readonly x: number;
  readonly y: number;
  /** Across the curve, one unit long. */
  readonly nx: number;
  readonly ny: number;
  /** Degrees it goes in. */
  readonly giro: number;
}

/** Where a cubic curve is at `t`. Past its end it goes on in a straight line. */
export function enLaCurva([a, b, c, d]: Curva, t: number): PuntoDeLaCurva {
  const k = Math.min(1, t);
  const u = 1 - k;
  const lugar = (i: 0 | 1): number =>
    u ** 3 * a[i] + 3 * u * u * k * b[i] + 3 * u * k * k * c[i] + k ** 3 * d[i];
  const paso = (i: 0 | 1): number =>
    3 * u * u * (b[i] - a[i]) + 6 * u * k * (c[i] - b[i]) + 3 * k * k * (d[i] - c[i]);
  const dx = paso(0);
  const dy = paso(1);
  const largo = Math.hypot(dx, dy);
  return {
    x: lugar(0) + dx * (t - k),
    y: lugar(1) + dy * (t - k),
    nx: -dy / largo,
    ny: dx / largo,
    giro: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

const n = (v: number): string => v.toFixed(1);

function trazo(puntos: readonly { x: number; y: number }[]): string {
  return `M${puntos.map((p) => `${n(p.x)} ${n(p.y)}`).join('L')}`;
}

/** Out of the headphones, up over the title and off the left edge. */
const DE_LOS_AURICULARES: Curva = [
  [-169, -145],
  [-262, -118],
  [-236, -492],
  [-814, -446],
];
/** Out of the lamp: the same way, on the side of the night. */
const DE_LA_LAMPARITA: Curva = [
  [187, -190],
  [276, -122],
  [232, -492],
  [838, -446],
];

/** How far both go on: the widest screen ends before it. */
const HASTA = 1.75;
/** Half the width of the staff: narrow at her hand, whole from a third of the way. */
const anchoDelPentagrama = (t: number): number => 4 + 15 * Math.min(1, t * 1.7);

/** The five lines of the staff, that wave a little. */
export const PENTAGRAMA: readonly string[] = [-2, -1, 0, 1, 2].map((linea) =>
  trazo(
    Array.from({ length: 101 }, (_, i) => {
      const t = (i / 100) * HASTA;
      const p = enLaCurva(DE_LOS_AURICULARES, t);
      const corre = linea * anchoDelPentagrama(t) * 0.92 + Math.sin(t * 9 + linea * 0.15) * 4;
      return { x: p.x + p.nx * corre, y: p.y + p.ny * corre };
    }),
  ),
);

export interface Nota {
  readonly transform: string;
  readonly doble: boolean;
  readonly rosa: boolean;
  /** Its turn to bob: the song goes out from the headphones. */
  readonly i: number;
}

/**
 * The notes on it: where, how far from its middle, whether it is two quavers, and its size. Three:
 * one by her hand and two above the title. Eleven spread over the whole sky fought with the words.
 */
const LUGAR_DE_LAS_NOTAS: readonly (readonly [number, number, boolean, number])[] = [
  [0.43, 11, true, 1.22],
  [0.8, -15, false, 1.46],
  [0.91, 10, true, 1.46],
];
export const NOTAS: readonly Nota[] = LUGAR_DE_LAS_NOTAS.map(([t, corre, doble, escala], i) => {
  const p = enLaCurva(DE_LOS_AURICULARES, t);
  // Half as turned as the staff: standing, they read as notes; lying on it, as marks.
  const giro = (((p.giro + 360) % 360) - 180) / 2;
  return {
    transform: `translate(${n(p.x + p.nx * corre)} ${n(p.y + p.ny * corre)}) rotate(${n(giro)}) scale(${escala})`,
    doble,
    rosa: i % 3 === 1,
    i,
  };
});

export const CAMINO = trazo(
  Array.from({ length: 81 }, (_, i) => enLaCurva(DE_LA_LAMPARITA, (i / 80) * HASTA)),
);

export interface Planetita {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly color: string;
  readonly anillo: boolean;
}

const COLORES = ['#ffd46a', '#ff8ac9', '#8b78f5', '#62c4ad'] as const;

/** The chapters of the journey. Counted here, not from their tree: that one brings all their pages. */
export const CAPITULOS = 11;

/** One little planet for each of the `cuantos` chapters, bigger the nearer. */
export function planetitas(cuantos: number): readonly Planetita[] {
  return Array.from({ length: cuantos }, (_, i) => {
    const p = enLaCurva(DE_LA_LAMPARITA, 0.12 + (i / Math.max(1, cuantos - 1)) * 0.76);
    return {
      x: +n(p.x),
      y: +n(p.y),
      r: +n(6.5 + (i / Math.max(1, cuantos - 1)) * 14),
      color: COLORES[i % COLORES.length],
      anillo: i % 4 === 2,
    };
  });
}

/**
 * The start menu, as in a game (Damian, 2026-12-21): going on comes first when there is something to
 * go on with, then a new game, and the music apart, below. `lado` is the side of the planet it belongs
 * to: looking at it brings that sky forward.
 */
export type ItemDelMenu = 'continuar' | 'nueva' | 'musica';
export interface Item {
  readonly id: ItemDelMenu;
  readonly titulo: string;
  readonly bajada: string;
  readonly lado: Opcion;
}

/**
 * With a saved game, a new one wipes it: it says so before it is touched, and asks again in words
 * (`confirmando`), the same confirmation as everywhere else in the view.
 */
export function itemsDelMenu(retoma: boolean, confirmando = false): readonly Item[] {
  const nueva: Item = {
    id: 'nueva',
    lado: 'aventura',
    ...(!retoma
      ? { titulo: $localize`Nueva partida`, bajada: $localize`Aprende Signals por el SignalVerso` }
      : confirmando
        ? {
            titulo: $localize`¿Borrar tu partida?`,
            bajada: $localize`Elige otra vez para empezar de cero`,
          }
        : {
            titulo: $localize`Nueva partida`,
            bajada: $localize`Borra tu partida y empieza de cero`,
          }),
  };
  const musica: Item = {
    id: 'musica',
    lado: 'musica',
    titulo: $localize`Escuchar música`,
    bajada: $localize`Yo paseo mientras tú trabajas`,
  };
  if (!retoma) return [nueva, musica];
  const continuar: Item = {
    id: 'continuar',
    lado: 'aventura',
    titulo: $localize`Continuar`,
    bajada: $localize`Sigue donde quedaste`,
  };
  return [continuar, nueva, musica];
}

/** The cursor goes round: past the last item it is on the first again, as in a game menu. */
export function moverElCursor(actual: number, paso: 1 | -1, cuantos: number): number {
  return (((actual + paso) % cuantos) + cuantos) % cuantos;
}

/** The speaker in the corner, by what touching it does. */
export const PARLANTE = {
  apagar: $localize`Jugar sin sonido`,
  prender: $localize`Jugar con sonido`,
} as const;
