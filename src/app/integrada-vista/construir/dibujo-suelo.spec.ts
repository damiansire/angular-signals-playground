import { MUESTRAS, SIN_CONSTRUIR, type Construido } from '../../libs/lo-construido';
import type { Trecho } from '../../libs/suelo-de-la-base';
import { RADIO } from '../base/base-escena';
import { dibujarSobreElDisco } from './dibujo-suelo';
import { TAU } from './pincel';
import { punto, type Vista } from './vista';
import { yaConstruido } from './ya-construido';

const suelo = (desde: number, hasta: number, alto: number): number[] =>
  Array.from({ length: MUESTRAS }, (_, i) => (i >= desde && i <= hasta ? alto : 0));

/** Paints a piece of what was built and says the color of any of its points, from 0 to 255. */
function pintar(
  algo: Partial<Construido>,
  tramo: Trecho,
): (i: number, h: number) => readonly number[] {
  const lienzo = document.createElement('canvas');
  lienzo.width = 500;
  lienzo.height = 400;
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })!;
  const medio = (tramo.a + tramo.b) / 2;
  const v: Vista = { cx: 250, cy: 250 + RADIO, s: 1, giro: (-medio / MUESTRAS) * TAU };
  dibujarSobreElDisco(ctx, v, yaConstruido({ ...SIN_CONSTRUIR, ...algo }, 1), tramo);
  return (i, h) => {
    const [x, y] = punto(v, i, h);
    return [...ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data];
  };
}

describe('what was built, painted over the disc of the base', () => {
  it('leaves alone the ground of the buildings: it covered the feet of the beacon', () => {
    const color = pintar({ terreno: suelo(156, 190, 60) }, { a: 112, b: 159 });
    expect(color(157, 40)[3]).toBe(255);
    for (const i of [114, 120, 125, 147]) expect(color(i, -6), `${i}`).toEqual([0, 0, 0, 0]);
  });

  it('a lake of more than half a planet has sand on both shores', () => {
    const terreno = suelo(170, 760, -60);
    const arena = [240, 223, 178, 255];
    expect(pintar({ terreno }, { a: 150, b: 195 })(168, -6)).toEqual(arena);
    expect(pintar({ terreno }, { a: 735, b: 780 })(762, -6)).toEqual(arena);
  });
});
