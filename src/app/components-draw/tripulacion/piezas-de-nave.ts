import type { IdDePieza } from '../../libs/piezas';
import { el } from '../../libs/svg';
import type { DibujanteDePiezas } from './hangar';
import { TINTA } from './tinta';

/**
 * The workshop's pieces (ADR 0039), each drawn around the point where its part sits on the ship: a
 * trail leaves the nozzle (x = -66) backwards, a decal is centred on the hull and an antenna piece
 * on the tip of the antenna, behind its light. `prefijo` keeps the gradients' ids apart.
 */
type Dibujo = (padre: SVGGElement, defs: SVGDefsElement, prefijo: string) => void;

const trazo = { stroke: TINTA, 'stroke-width': 1.1, 'stroke-linejoin': 'round' } as const;

/** From the tail (transparent) to the nozzle. */
function haciaLaTobera(
  defs: SVGDefsElement,
  id: string,
  paradas: readonly (readonly [number, string, number])[],
): string {
  const g = el(defs, 'linearGradient', {
    id,
    gradientUnits: 'userSpaceOnUse',
    x1: -150,
    y1: 0,
    x2: -66,
    y2: 0,
  });
  for (const [offset, color, opacidad] of paradas)
    el(g, 'stop', { offset, 'stop-color': color, 'stop-opacity': opacidad });
  return `url(#${id})`;
}

const estrella = (r: number, adentro: number): string =>
  Array.from({ length: 10 }, (_, k) => {
    const a = (Math.PI * k) / 5 - Math.PI / 2;
    const largo = k % 2 ? adentro : r;
    return `${k ? 'L' : 'M'}${(Math.cos(a) * largo).toFixed(1)} ${(Math.sin(a) * largo).toFixed(1)}`;
  }).join('') + 'Z';

const DIBUJOS: Readonly<Record<IdDePieza, Dibujo>> = {
  'estela-burbujas': (g, defs, prefijo) => {
    const agua = haciaLaTobera(defs, `${prefijo}-burbujas`, [
      [0, '#7fd4ee', 0],
      [0.5, '#7fd4ee', 0.7],
      [1, '#e2f9ff', 1],
    ]);
    el(g, 'path', { d: 'M-66 -9C-82 -11-98 -5-110 0C-98 5-82 11-66 9Z', fill: agua });
    for (const [cx, cy, r] of [
      [-92, -12, 6],
      [-104, 7, 8],
      [-120, -8, 5],
      [-131, 5, 6.5],
      [-146, -5, 4],
      [-86, 13, 3.6],
    ]) {
      el(g, 'circle', {
        cx,
        cy,
        r,
        fill: '#c9f1fb',
        'fill-opacity': 0.65,
        stroke: '#3f9dbd',
        'stroke-width': 1.5,
      });
      el(g, 'circle', { cx: cx - r * 0.32, cy: cy - r * 0.34, r: r * 0.26, fill: '#fff' });
    }
  },
  'estela-aurora': (g, defs, prefijo) => {
    const verde = haciaLaTobera(defs, `${prefijo}-aurora-v`, [
      [0, '#35d6a4', 0],
      [0.45, '#35d6a4', 0.85],
      [1, '#d4ffe9', 1],
    ]);
    const violeta = haciaLaTobera(defs, `${prefijo}-aurora-m`, [
      [0, '#8d5cf6', 0],
      [0.5, '#8d5cf6', 0.85],
      [1, '#c7a8ff', 1],
    ]);
    // Two ribbons that cross: with one colour under the other it read as a plain green flame.
    el(g, 'path', {
      d: 'M-66 -13C-88 -20-104 -2-122 -9C-134 -14-142 -10-152 -4C-140 -4-134 -2-122 2C-104 8-88 -4-66 5Z',
      fill: violeta,
    });
    el(g, 'path', {
      d: 'M-66 13C-88 19-102 3-120 10C-131 14-138 12-146 7C-136 6-130 2-120 -1C-102 -7-88 4-66 -5Z',
      fill: verde,
    });
    el(g, 'path', { d: 'M-66 -5C-78 -6-90 -2-98 0C-90 2-78 6-66 5Z', fill: '#f2fff9' });
  },
  'estela-arcoiris': (g, defs, prefijo) => {
    const franjas = ['#ff5f6d', '#ffa63d', '#ffdf5a', '#4fcf8c', '#4aa8f0', '#9a6bf0'];
    const alto = 4.2;
    franjas.forEach((color, k) => {
      const y = (k - franjas.length / 2) * alto;
      // The lower edge is the upper one moved down, a hair into the next stripe: no gaps between them.
      const b = y + alto + 0.6;
      el(g, 'path', {
        d:
          `M-64 ${y}C-84 ${y - 5} -100 ${y + 6} -120 ${y + 1}C-140 ${y - 4} -142 ${y - 3} -150 ${y}` +
          `V${b}C-142 ${b - 3} -140 ${b - 4} -120 ${b + 1}C-100 ${b + 6} -84 ${b - 5} -64 ${b}Z`,
        fill: haciaLaTobera(defs, `${prefijo}-arco-${k}`, [
          [0, color, 0],
          [0.35, color, 0.95],
          [1, color, 1],
        ]),
      });
    });
  },
  'calco-rayo': (g) => {
    el(g, 'path', { d: 'M3 -11L-7 2L-1 2L-4 11L7 -2.5L1 -2.5Z', fill: '#ffd23f', ...trazo });
  },
  'calco-luna': (g) => {
    el(g, 'path', {
      d: 'M3.5 -9.5A10 10 0 1 0 9 5A8.4 8.4 0 0 1 3.5 -9.5Z',
      fill: '#fff3c4',
      ...trazo,
    });
    el(g, 'circle', { cx: -3.6, cy: 1.6, r: 1.5, fill: '#e3c987' });
    el(g, 'circle', { cx: 0.4, cy: 6, r: 1, fill: '#e3c987' });
  },
  'calco-papas': (g) => {
    for (const [x, y, giro] of [
      [-5, -9, -12],
      [-1.6, -11.5, -3],
      [1.8, -10.5, 5],
      [5, -8.5, 13],
    ])
      el(g, 'rect', {
        x: -1.5,
        y: 0,
        width: 3,
        height: 13,
        rx: 0.6,
        fill: '#ffd873',
        stroke: TINTA,
        'stroke-width': 0.8,
        transform: `translate(${x} ${y}) rotate(${giro})`,
      });
    el(g, 'path', { d: 'M-8 -2.5Q0 2.5 8 -2.5L5.8 10L-5.8 10Z', fill: '#e8433f', ...trazo });
    el(g, 'circle', { cx: 0, cy: 4.6, r: 2.1, fill: '#ffd873' });
  },
  'antena-estrella': (g) => {
    el(g, 'path', { d: estrella(14.5, 6.6), fill: '#ffcf4a', ...trazo, 'stroke-width': 1.5 });
    el(g, 'path', {
      d: 'M-6.5 -4.2L-2.6 -5.2L-0.6 -10',
      fill: 'none',
      stroke: '#fff6cf',
      'stroke-width': 1.8,
      'stroke-linecap': 'round',
    });
  },
  'antena-plato': (g) => {
    const plato = el(g, 'g', { transform: 'rotate(-28)' });
    // The feed on its arm looks out of the bowl: without it the dish read as a half moon.
    el(plato, 'path', { d: 'M-3 -16C-15 -9-15 9-3 16Z', fill: '#b9c6da', ...trazo });
    el(plato, 'ellipse', { cx: -3, cy: 0, rx: 4.6, ry: 16, fill: '#eef3fa', ...trazo });
    el(plato, 'path', { d: 'M-3 0H11', stroke: TINTA, 'stroke-width': 2 });
    el(plato, 'circle', { cx: 12, cy: 0, r: 3, fill: '#ff6b5e', ...trazo });
  },
  'antena-molinete': (g) => {
    // Turned by `.nave-molinete` in styles.css, so the background pause and reduced motion stop it.
    const aspas = el(g, 'g', { class: 'nave-molinete' });
    ['#ff7a9c', '#ffd23f', '#5ccfae', '#6db3f2'].forEach((color, k) => {
      const aspa = el(aspas, 'g', { transform: `rotate(${k * 90})` });
      el(aspa, 'path', { d: 'M0 0L0 -16C9 -15 13 -9 11 -4Z', fill: color, ...trazo });
      el(aspa, 'path', { d: 'M0 0L0 -16L5.4 -8Z', fill: '#fff', 'fill-opacity': 0.4 });
    });
  },
};

export const dibujarPieza: DibujanteDePiezas = (padre, id, defs, prefijo) =>
  DIBUJOS[id](padre, defs, prefijo);
