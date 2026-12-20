import { azar } from '../../libs/azar';

/** The Christmas of her house, with a seed: the same branches and the same snow on every visit. */

/**
 * Snow lying along an edge, from `x0` to `x1`: a little uneven on top, and hanging over it in drops
 * that are never the same. `y` is where the edge is.
 */
function nieveEnElBorde(
  x0: number,
  x1: number,
  y: (x: number) => number,
  { paso, alto, cuelga, semilla }: { paso: number; alto: number; cuelga: number; semilla: number },
): string {
  const n = Math.round((x1 - x0) / paso);
  const fila = (desvio: (i: number) => number): (readonly [number, number])[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const x = x0 + ((x1 - x0) * i) / n;
      return [x, y(x) + desvio(i)] as const;
    });
  const arriba = fila((i) => -alto * (0.7 + azar(i + semilla) * 0.5));
  const abajo = fila((i) => (i % 2 ? 0.45 + azar(i + semilla + 50) * 0.55 : 0.12) * cuelga);
  const puntos = [...arriba, ...abajo.reverse()];
  // Through the middle of each side, with the points as controls: it cannot overshoot them.
  const medio = (i: number): string => {
    const [a, b] = [puntos[i], puntos[(i + 1) % puntos.length]];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  const curvas = puntos.map(
    (_, i) =>
      `Q${puntos[(i + 1) % puntos.length].map((v) => v.toFixed(1)).join(' ')} ${medio((i + 1) % puntos.length)}`,
  );
  return `M${medio(0)}${curvas.join('')}Z`;
}

// ─── Around her window ───────────────────────────────────────────────────────────────────────────

/** The middle of the window's frame. */
const RADIO_DEL_MARCO = 357;

/** Fir twigs all around the frame, each lying on the one before. */
export const RAMAS = Array.from({ length: 92 }, (_, i) => {
  const a = (i / 92) * 360;
  return {
    giro: +a.toFixed(1),
    alto: +(-RADIO_DEL_MARCO + (azar(i + 601) - 0.5) * 22).toFixed(1),
    // Along the circle, opening a little to each side by turns.
    abre: +((i % 2 ? -24 : 22) + (azar(i + 631) - 0.5) * 20).toFixed(1),
    escala: +(0.9 + azar(i + 661) * 0.35).toFixed(2),
    tono: i % 3,
  };
});

/** Degrees from the top; the bow is up there and the flower box covers the bottom. */
const alrededor = (n: number, libre: number, i: number): number =>
  libre + ((360 - 2 * libre) * i) / (n - 1);
const enElMarco = (grados: number, r: number): readonly [number, number] => {
  const a = (grados * Math.PI) / 180;
  return [Math.sin(a) * r, -Math.cos(a) * r];
};

/** Three berries together, between one light and the next. */
export const BAYAS = Array.from({ length: 16 }, (_, i) => {
  const [x, y] = enElMarco(alrededor(17, 24, i + 0.5), RADIO_DEL_MARCO + (i % 2 ? -8 : 8));
  return { x: +x.toFixed(1), y: +y.toFixed(1) };
});

// ─── Under the edge of the roof ──────────────────────────────────────────────────────────────────

/** The edge of the roof over the window (`ventana-con-lluvia.component.html`). */
const alturaDelAlero = (x: number): number => {
  const t = (x + 1500) / 3000;
  return -464 + 2 * t * (1 - t) * 54;
};
export const NIEVE_DEL_ALERO = nieveEnElBorde(-1560, 1560, (x) => alturaDelAlero(x) - 24, {
  paso: 46,
  alto: 46,
  cuelga: 26,
  semilla: 701,
});
export const NIEVE_DEL_CANTERO = nieveEnElBorde(-404, 404, () => 2, {
  paso: 31,
  alto: 17,
  cuelga: 34,
  semilla: 811,
});
