import { azar } from '../../libs/azar';
import { LUGARES, RADIO, VOLCANES } from './rutina';

/**
 * What grows on the planet by itself, with a seed: the same planet on every visit. Everything is
 * placed by its angle and drawn standing on the top of the planet.
 */

export interface Mata {
  readonly giro: number;
  readonly d: string;
  readonly clara: boolean;
}

export interface Flor {
  readonly giro: number;
  readonly alto: number;
  readonly color: string;
  readonly escala: number;
}

const COLORES = ['#ffffff', '#ffd46a', '#ff9fcf', '#c9b6ff'] as const;

const f = (v: number): string => v.toFixed(1);

/** Where grass and flowers would come out through something she takes care of. */
function ocupado(grados: number): boolean {
  const cerca = (lugar: number, margen: number): boolean =>
    Math.abs(((((grados - lugar) % 360) + 540) % 360) - 180) < margen;
  return (
    cerca(LUGARES.casa, 14) ||
    cerca(LUGARES.huerto, 21) ||
    cerca(LUGARES.rosa, 4) ||
    VOLCANES.some((v) => cerca(v, 3))
  );
}

export const MATAS: readonly Mata[] = Array.from({ length: 170 }, (_, i): Mata => {
  const giro = (i / 170) * 360 + azar(i) * 1.6;
  const h = 10 + azar(i + 300) * 15;
  return {
    giro: +giro.toFixed(1),
    clara: azar(i + 900) > 0.55,
    d:
      `M-7 3Q-9 ${f(-h * 0.5)} -13 ${f(-h * 0.9)}Q-5 ${f(-h * 0.5)} -2 3Z` +
      `M-3 3Q-2 ${f(-h * 0.7)} 2 ${f(-h * 1.3)}Q4 ${f(-h * 0.6)} 3 3Z` +
      `M2 3Q6 ${f(-h * 0.5)} 12 ${f(-h)}Q10 ${f(-h * 0.4)} 7 3Z`,
  };
}).filter((m) => !ocupado(-m.giro));

export const FLORES: readonly Flor[] = Array.from({ length: 64 }, (_, i): Flor => ({
  giro: +(azar(i + 40) * 360).toFixed(1),
  alto: +(16 + azar(i + 77) * 20).toFixed(1),
  color: COLORES[i % COLORES.length],
  escala: +(0.75 + azar(i + 130) * 0.5).toFixed(2),
})).filter((x) => !ocupado(-x.giro));

/** Meadows on the face of the planet, below the path she has worn. */
export const PRADERAS = Array.from({ length: 16 }, (_, i) => ({
  giro: +((i / 16) * 360 + azar(i + 11) * 14).toFixed(1),
  alto: +(RADIO - 120 - azar(i + 21) * 190).toFixed(1),
  rx: +(54 + azar(i + 31) * 60).toFixed(1),
  ry: +(15 + azar(i + 51) * 17).toFixed(1),
}));

/** Little flowers seen from above, on the face of the planet. */
export const FLORES_DE_LEJOS = Array.from({ length: 150 }, (_, i) => {
  const a = azar(i + 500) * Math.PI * 2;
  const d = RADIO - 62 - azar(i + 700) * 270;
  return {
    cx: +(Math.cos(a) * d).toFixed(1),
    cy: +(Math.sin(a) * d).toFixed(1),
    r: +(2.4 + azar(i + 800) * 3).toFixed(1),
    color: COLORES[i % COLORES.length],
  };
});

export const ESTRELLAS = Array.from({ length: 130 }, (_, i) => ({
  x: +(azar(i + 1) * 100).toFixed(2),
  y: +(azar(i + 201) * 100).toFixed(2),
  r: +(1.6 + azar(i + 401) * 2.6).toFixed(1),
  titila: i % 6 === 0,
}));

/** Apples on the tree, from the foot of its trunk. */
export const MANZANAS = [
  [-34, -214],
  [10, -268],
  [62, -236],
  [108, -262],
  [164, -232],
  [92, -176],
  [8, -172],
] as const;
