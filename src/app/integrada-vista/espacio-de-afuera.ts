import { azar } from '../libs/azar';
import { el } from '../libs/svg';

/**
 * The space outside Signal Space, as the prologue opens on it: the sky, its nebulae and stars, the
 * rocks, the dark shapes in front and, far away, the fleet the crew calls home. The opening lore
 * cinematic ends on this same frame and cuts straight into the prologue, so both draw it from here:
 * with two copies, the cut would show every number that drifted apart.
 *
 * Coordinates are the prologue's `viewBox` (1600 × 900).
 */

export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** Short numbers in attributes: fifteen decimals make every frame's `transform` three times heavier. */
export const r2 = (v: number): string => (Math.round(v * 100) / 100).toString();

/** A closed organic shape around a centre: rocks and clouds, each with its seed. */
export function mancha(
  cx: number,
  cy: number,
  radio: number,
  semilla: number,
  irregular = 0.28,
): string {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const r = radio * (1 - irregular / 2 + azar(semilla * 31 + i) * irregular);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r * 0.82 };
  });
  const medio = (a: Punto, b: Punto): Punto => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const m0 = medio(pts[n - 1], pts[0]);
  let d = `M${r2(m0.x)} ${r2(m0.y)}`;
  for (let i = 0; i < n; i++) {
    const m = medio(pts[i], pts[(i + 1) % n]);
    d += `Q${r2(pts[i].x)} ${r2(pts[i].y)} ${r2(m.x)} ${r2(m.y)}`;
  }
  return d + 'Z';
}

/** The sky's vertical gradient: near black on top, the violet of Zone.js space below. */
export const CIELO_DE_AFUERA: readonly (readonly [number, string])[] = [
  [0, '#07080c'],
  [0.42, '#0c0f2a'],
  [0.78, '#1a1440'],
  [1, '#2a1846'],
];

/** Nebula tints: violet and teal, with the opacity at their centre. */
export const TINTES_DE_NEBULOSA = {
  v: { color: '#8a5ad0', centro: 0.42 },
  t: { color: '#2f9a80', centro: 0.3 },
} as const;

export const NEBULOSAS_DE_AFUERA = [
  { cx: 360, cy: 620, rx: 620, ry: 300, tinte: 'v' },
  { cx: 1260, cy: 240, rx: 520, ry: 260, tinte: 't' },
  { cx: 820, cy: 820, rx: 760, ry: 200, tinte: 'v' },
] as const;

export interface EstrellaDeAfuera {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly fill: string;
  readonly opacity: number;
  /** Which of the three twinkling groups it belongs to. */
  readonly grupo: number;
}

/** The small stars: 260, spread past the `viewBox` so a screen wider than 16:9 sees sky too. */
export function estrellasDeAfuera(): readonly EstrellaDeAfuera[] {
  return Array.from({ length: 260 }, (_, i) => ({
    cx: Math.round((-700 + azar(i) * 3000) * 100) / 100,
    cy: Math.round((-300 + azar(i + 900) * 1500) * 100) / 100,
    r: Math.round((0.6 + azar(i + 1800) * 1.4) * 100) / 100,
    fill: azar(i + 2700) > 0.8 ? '#ffe2b8' : '#d6dcf4',
    opacity: Math.round((0.35 + azar(i + 3600) * 0.6) * 100) / 100,
    grupo: i % 3,
  }));
}

/** A few big cross-shaped stars: with every star alike the sky reads as noise. */
export function estrellasCercanas(): readonly string[] {
  return Array.from({ length: 16 }, (_, i) => {
    const x = -300 + azar(i + 50) * 2200,
      y = -100 + azar(i + 70) * 1000,
      r = 5 + azar(i + 90) * 6;
    return `M${r2(x)} ${r2(y - r)}Q${r2(x)} ${r2(y)} ${r2(x + r)} ${r2(y)}Q${r2(x)} ${r2(y)} ${r2(x)} ${r2(y + r)}Q${r2(x)} ${r2(y)} ${r2(x - r)} ${r2(y)}Q${r2(x)} ${r2(y)} ${r2(x)} ${r2(y - r)}Z`;
  });
}

export interface PiedraDeAfuera {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly k: number;
  readonly giro: number;
}

/** Rocks at mid distance: they pass faster than the stars, and that is the depth. */
export function piedrasDeAfuera(): readonly PiedraDeAfuera[] {
  return Array.from({ length: 8 }, (_, k) => ({
    x: 200 + k * 380 + azar(k + 400) * 160,
    y: k % 2 ? 760 + azar(k + 410) * 90 : 110 + azar(k + 420) * 70,
    r: 16 + azar(k + 430) * 26,
    k,
    giro: (azar(k + 440) - 0.5) * 0.02,
  }));
}

/** The dark shapes in front, the closest layer: they frame the scene. */
export const SILUETAS_DE_AFUERA = [
  { x: 120, y: 980, r: 230, s: 21 },
  { x: 1480, y: -90, r: 200, s: 23 },
  { x: 2300, y: 990, r: 260, s: 29 },
] as const;

/**
 * Home, where the crew flies back to: not a planet but the fleet (`docs/historia/lore-inicial.md`).
 * Seen from far it is a warm cluster, the same amber the people's windows had on Earth.
 */
export const CASA_EN_EL_CIELO: Punto = { x: 1460, y: 430 };

/** The windows of the far ark: rows along its hull, some dark. */
export function ventanasDeLaFlotaLejana(): readonly Punto[] {
  const v: Punto[] = [];
  for (let fila = 0; fila < 3; fila++) {
    for (let k = 0; k < 16; k++) {
      if (azar(k * 7 + fila * 131 + 5) < 0.22) continue;
      v.push({ x: -74 + k * 9.6 + (fila % 2) * 4, y: -9 + fila * 8 });
    }
  }
  return v;
}

/** The small ships around the ark: position, length and tilt. */
export const NAVES_DE_LA_FLOTA_LEJANA = [
  { x: -96, y: -52, largo: 34, giro: -6 },
  { x: 70, y: -60, largo: 26, giro: -10 },
  { x: 104, y: 38, largo: 40, giro: -4 },
  { x: -60, y: 54, largo: 22, giro: -8 },
  { x: 20, y: 70, largo: 18, giro: -12 },
] as const;

/**
 * Draws the far fleet centred on (0, 0): a warm halo, the long ark with its lit windows and a few
 * small ships around it. `prefijo` keeps the gradient ids of two scenes apart.
 */
export function dibujarFlotaLejana(
  padre: SVGGElement,
  defs: SVGDefsElement,
  prefijo: string,
): void {
  const halo = el(defs, 'radialGradient', { id: `${prefijo}-flota-halo` });
  el(halo, 'stop', { offset: 0, 'stop-color': '#ffb877', 'stop-opacity': 0.42 });
  el(halo, 'stop', { offset: 0.55, 'stop-color': '#ff9a5c', 'stop-opacity': 0.14 });
  el(halo, 'stop', { offset: 1, 'stop-color': '#ff9a5c', 'stop-opacity': 0 });
  const casco = el(defs, 'linearGradient', {
    id: `${prefijo}-flota-casco`,
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 1,
  });
  el(casco, 'stop', { offset: 0, 'stop-color': '#6a5a8c' });
  el(casco, 'stop', { offset: 0.5, 'stop-color': '#3a2d5c' });
  el(casco, 'stop', { offset: 1, 'stop-color': '#1d1533' });

  el(padre, 'ellipse', { rx: 170, ry: 120, fill: `url(#${prefijo}-flota-halo)` });
  const flota = el(padre, 'g', { transform: 'rotate(-8)' });
  for (const n of NAVES_DE_LA_FLOTA_LEJANA) {
    const g = el(flota, 'g', { transform: `translate(${n.x} ${n.y}) rotate(${n.giro})` });
    el(g, 'rect', {
      x: -n.largo / 2,
      y: -3.5,
      width: n.largo,
      height: 7,
      rx: 3.5,
      fill: `url(#${prefijo}-flota-casco)`,
    });
    el(g, 'circle', { cx: n.largo / 2 - 4, cy: 0, r: 1.5, fill: '#ffe08a' });
    el(g, 'circle', { cx: -n.largo / 2, cy: 0, r: 2.4, fill: '#ffb877', opacity: 0.8 });
  }
  // The ark: a long hull with a raised deck, its engines glowing at the stern.
  el(flota, 'path', {
    d: 'M-92 -4C-92 -16-80 -20-60 -20L52 -22C70 -22 88 -14 92 -2C94 10 80 18 60 18L-62 18C-82 18-92 10-92 -4Z',
    fill: `url(#${prefijo}-flota-casco)`,
    stroke: '#2b1b33',
    'stroke-width': 1.5,
  });
  el(flota, 'path', {
    d: 'M-40 -20C-36 -34-10 -38 12 -34C24 -32 30 -26 30 -21Z',
    fill: `url(#${prefijo}-flota-casco)`,
    stroke: '#2b1b33',
    'stroke-width': 1.2,
  });
  el(flota, 'path', {
    d: 'M-80 -18C-40 -22 40 -23 80 -16',
    fill: 'none',
    stroke: '#cbb6ff',
    'stroke-opacity': 0.45,
    'stroke-width': 1.6,
  });
  for (const v of ventanasDeLaFlotaLejana()) {
    el(flota, 'circle', { cx: v.x, cy: v.y, r: 1.7, fill: '#ffe08a' });
  }
  el(flota, 'circle', { cx: -14, cy: -29, r: 1.6, fill: '#ffe08a' });
  el(flota, 'circle', { cx: 2, cy: -30, r: 1.6, fill: '#ffe08a' });
  el(flota, 'ellipse', { cx: 96, cy: -2, rx: 9, ry: 7, fill: '#ffb877', opacity: 0.85 });
  el(flota, 'ellipse', { cx: 100, cy: -2, rx: 16, ry: 10, fill: '#ff9a5c', opacity: 0.25 });
}
