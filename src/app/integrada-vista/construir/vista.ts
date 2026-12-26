import type { Lugar } from '../../libs/construir';
import { MUESTRAS, enElAnillo } from '../../libs/lo-construido';
import { TAU, type Lienzo } from './pincel';
import { RADIO } from '../base/base-escena';

/** From the planet to the canvas and back: where its center is, how big and how far it turned. */
export interface Vista {
  readonly cx: number;
  readonly cy: number;
  /** Pixels per unit of the base's drawing. */
  readonly s: number;
  /** In radians, clockwise. */
  readonly giro: number;
}

export function punto(v: Vista, i: number, h: number): readonly [number, number] {
  const a = (i / MUESTRAS) * TAU + v.giro;
  const r = (RADIO + h) * v.s;
  return [v.cx + Math.sin(a) * r, v.cy - Math.cos(a) * r];
}

/** What is under a point of the canvas. */
export function lugarEn(v: Vista, x: number, y: number): Lugar {
  const dx = x - v.cx;
  const dy = y - v.cy;
  return {
    i: enElAnillo(((Math.atan2(dx, -dy) - v.giro) / TAU) * MUESTRAS),
    h: Math.hypot(dx, dy) / v.s - RADIO,
  };
}

/** Draws standing on the planet: there (0, 0) is the ground, up is away from it and 1 is one unit. */
export function parado(
  ctx: Lienzo,
  v: Vista,
  i: number,
  h: number,
  dibujar: (ctx: Lienzo) => void,
): void {
  const [x, y] = punto(v, i, h);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((i / MUESTRAS) * TAU + v.giro);
  ctx.scale(v.s, v.s);
  dibujar(ctx);
  ctx.restore();
}
