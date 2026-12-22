import type { LineaEnPantalla } from './cinematica-guion';

/**
 * The camera of the cinematics on an upright screen. The scenes are composed for a 16:9 canvas, and
 * on a phone the whole canvas is a strip with ships of 24 px between two empty bands. Here the
 * canvas takes the full height instead, and the camera goes to whoever speaks or to what happens.
 * On a landscape screen the whole scene fits, so there is no camera.
 */

/** A region of the scene, in the units of its 1600 × 900 canvas: left, top, right, bottom. */
export type Plano = readonly [number, number, number, number];

/** The room the scene has between the two bars, in px. */
export interface Visor {
  readonly ancho: number;
  readonly alto: number;
}

export interface Encuadre {
  readonly escala: number;
  readonly x: number;
  readonly y: number;
}

export const LIENZO = { ancho: 1600, alto: 900 } as const;

/** Closer than this the drawings lose their thin strokes, and a ship fills the phone. */
export const ACERCA_MAX = 1.6;

/** Narrower than this, the whole canvas leaves more empty night than scene. */
const VERTICAL_HASTA = 1.15;

export function esVertical({ ancho, alto }: Visor): boolean {
  return ancho > 0 && alto > 0 && ancho / alto < VERTICAL_HASTA;
}

/** Where the canvas goes, at full height and from its top left corner, for the shot to fit whole. */
export function encuadrar([x0, y0, x1, y1]: Plano, visor: Visor): Encuadre {
  const px = visor.alto / LIENZO.alto;
  const escala = Math.min(visor.ancho / ((x1 - x0) * px), LIENZO.alto / (y1 - y0), ACERCA_MAX);
  return {
    escala,
    x: visor.ancho / 2 - ((x0 + x1) / 2) * px * escala,
    y: visor.alto / 2 - ((y0 + y1) / 2) * px * escala,
  };
}

/** The shots of a chapter: the opening one, and those a line brings, by its id or by its beat. */
export type Planos = Readonly<Record<string, Plano>> & { readonly abre: Plano };

/** The shot on screen: a line without its own keeps the one before it. */
export function planoDe(
  planos: Planos,
  reloj: readonly LineaEnPantalla[],
  linea: LineaEnPantalla | null,
): Plano {
  const hasta = linea ? reloj.findIndex((l) => l.id === linea.id) : -1;
  for (let i = hasta; i >= 0; i--) {
    const { id, beat } = reloj[i];
    const plano = planos[id] ?? (beat ? planos[beat] : undefined);
    if (plano) return plano;
  }
  return planos.abre;
}
