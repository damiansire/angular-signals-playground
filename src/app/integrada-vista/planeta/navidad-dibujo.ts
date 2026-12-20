import { azar } from '../../libs/azar';

/** The Christmas of her house, with a seed: the same branches and the same lights on every visit. */

export const COLORES_DE_LUZ = ['#ffd46a', '#ff5a4f', '#7cc4ff', '#8fe08a', '#ff9fcf'] as const;

export interface Foco {
  readonly x: number;
  readonly y: number;
  /** Degrees it hangs turned. */
  readonly giro: number;
  readonly color: string;
  /** The lights take turns in two groups. */
  readonly turno: 0 | 1;
  readonly escala?: number;
}

const foco = (i: number, x: number, y: number, giro = 0): Foco => ({
  x: +x.toFixed(1),
  y: +y.toFixed(1),
  giro: +giro.toFixed(1),
  color: COLORES_DE_LUZ[i % COLORES_DE_LUZ.length],
  turno: (i % 2) as 0 | 1,
});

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

export const FOCOS_DE_LA_CORONA = Array.from({ length: 17 }, (_, i) => {
  const grados = alrededor(17, 24, i);
  return foco(i, ...enElMarco(grados, RADIO_DEL_MARCO + (i % 2 ? 9 : -9)), grados);
});
/** Three berries together, between one light and the next. */
export const BAYAS = Array.from({ length: 16 }, (_, i) => {
  const [x, y] = enElMarco(alrededor(17, 24, i + 0.5), RADIO_DEL_MARCO + (i % 2 ? -8 : 8));
  return { x: +x.toFixed(1), y: +y.toFixed(1) };
});

// ─── Under the edge of the roof ──────────────────────────────────────────────────────────────────

const GAJO = 150;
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
/** The cable hangs in swags from the edge, and from each swag, three lights. */
export const CABLE_DEL_ALERO = Array.from({ length: 20 }, (_, i) => {
  const x = -1500 + i * GAJO;
  const y = alturaDelAlero(x);
  const fin = alturaDelAlero(x + GAJO);
  return `M${x} ${y.toFixed(1)}Q${x + GAJO / 2} ${((y + fin) / 2 + 44).toFixed(1)} ${x + GAJO} ${fin.toFixed(1)}`;
}).join('');
export const FOCOS_DEL_ALERO = Array.from({ length: 60 }, (_, i) => {
  const t = [0.2, 0.5, 0.8][i % 3];
  const x = -1500 + (Math.floor(i / 3) + t) * GAJO;
  return foco(i, x, alturaDelAlero(x) + 88 * t * (1 - t), (0.5 - t) * -28);
});

// ─── On the house, from the planet ───────────────────────────────────────────────────────────────

export const FOCOS_DE_LA_CASA = Array.from({ length: 17 }, (_, i) => {
  const t = (i + 0.5) / 17;
  // Along its eave, from the foot of the house, and over the shade: lower they ran into its number.
  return { ...foco(i, -190 + 380 * t, -157 - 2 * t * (1 - t) * 44, (0.5 - t) * -20), escala: 0.62 };
});
