import { TINTA } from '../../components-draw/tripulacion/tinta';
import { el, type Atributos } from '../../libs/svg';
import type { Operador } from '../operadores-del-prologo';

/**
 * The three operators as things, each with a shape of its own that says what it does: no shared
 * card, no icon. Drawn around the point where they plug into the pipe, whose bore is ±24.
 */

/** Ids belong to the document: everything this scene defines starts like this. */
export const tinte = (id: string): string => `url(#na-${id})`;

export const linea = (
  p: Element,
  d: string,
  stroke: string,
  ancho: number,
  mas: Atributos = {},
): SVGPathElement =>
  el(p, 'path', {
    d,
    fill: 'none',
    stroke,
    'stroke-width': ancho,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...mas,
  });

export function letra(p: Element, texto: string, a: Atributos): SVGTextElement {
  const t = el(p, 'text', { 'text-anchor': 'middle', class: 'na-mono', ...a });
  t.textContent = texto;
  return t;
}

const solido = (p: Element, d: string, fill: string, ancho = 1.6, mas: Atributos = {}): void => {
  el(p, 'path', {
    d,
    fill,
    stroke: TINTA,
    'stroke-width': ancho,
    'stroke-linejoin': 'round',
    ...mas,
  });
};

/** A gear's outline, with its teeth. */
function dientes(radio: number, cuantos: number): string {
  return (
    Array.from({ length: cuantos * 4 }, (_, i) => {
      const a = (i / (cuantos * 4)) * Math.PI * 2;
      const r = i % 4 < 2 ? radio : radio * 0.77;
      return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    }).join('') + 'Z'
  );
}

/** A gearbox: what goes in is not what comes out, so the value is hidden while it changes. */
function dibujarMap(g: Element): void {
  solido(g, 'M-56 -24H-40V24H-56ZM40 -24H56V24H40Z', tinte('laton-osc'));
  solido(
    g,
    'M-44 -30C-36 -50-16 -58 4 -56C30 -54 46 -38 46 -12L46 30C40 44 22 50 0 50C-22 50-40 44-46 30L-46 -14C-46 -20-46 -25-44 -30Z',
    tinte('azul'),
    2,
  );
  linea(g, 'M-34 -36C-26 -46-12 -50 4 -49', '#fff', 3, { 'stroke-opacity': 0.55 });
  el(g, 'path', {
    d: 'M-34 -14C-34 -32-18 -42 2 -41C22 -40 34 -28 34 -10L34 18C34 30 18 37 0 37C-18 37-34 30-34 18Z',
    fill: '#16213d',
  });
  const rueda = (x: number, y: number, r: number, n: number, color: string, clase: string) => {
    const w = el(el(g, 'g', { transform: `translate(${x} ${y})` }), 'g', { class: clase });
    solido(w, dientes(r, n), color, 1.4);
    el(w, 'circle', { r: r * 0.5, fill: '#16213d', 'fill-opacity': 0.35 });
    el(w, 'circle', { r: r * 0.2, fill: '#16213d' });
    el(w, 'circle', { cx: r * 0.36, r: r * 0.08, fill: '#16213d' });
  };
  rueda(-11, 7, 23, 9, '#f2b755', 'na-gira');
  rueda(17, -18, 14, 6, '#dfe6f2', 'na-gira na-gira--al-reves');
}

/** A clear length of pipe, closed by a brass ring at each end. */
function tramoDeVidrio(g: Element, color: string): void {
  el(g, 'path', { d: 'M-48 -24H48V24H-48Z', fill: color, 'fill-opacity': 0.16 });
  linea(g, 'M-46 -23H46M-46 23H46', color, 2.2, { 'stroke-opacity': 0.8 });
  for (const x of [-50, 50]) solido(g, `M${x - 5} -28h10v56h-10z`, tinte('laton-osc'), 1.5);
}

/** Clear pipe with an eye on top: the value is in sight all the way through, and goes on. */
function dibujarTap(g: Element): void {
  tramoDeVidrio(g, '#cfeee6');
  linea(g, 'M-38 -15H24', '#fff', 3.5, { 'stroke-opacity': 0.5 });
  solido(g, 'M-20 -22C-18 -30-14 -34-12 -38H12C14 -34 18 -30 20 -22Z', tinte('laton-osc'));
  solido(g, 'M-45 -55C-31 -83 31 -83 45 -55C31 -28-31 -28-45 -55Z', tinte('verde'), 2);
  solido(g, 'M-34 -54C-23 -72 23 -72 34 -54C23 -37-23 -37-34 -54Z', '#fffaf2', 1.4);
  const iris = el(g, 'g', { class: 'na-iris' });
  el(iris, 'circle', { cy: -54, r: 11, fill: '#2f8566' });
  el(iris, 'circle', { cy: -54, r: 5.8, fill: '#1c1a2b' });
  el(iris, 'circle', { cx: 3.4, cy: -57.5, r: 2.6, fill: '#fff' });
  linea(g, 'M-29 -66C-18 -74 2 -77 15 -74', '#fff', 2.8, { 'stroke-opacity': 0.6 });
}

/** A strainer across the pipe, with the jar where what does not pass ends up. */
function dibujarFilter(g: Element): void {
  tramoDeVidrio(g, '#f0d5ec');
  solido(g, 'M8 23H40L36 37H12Z', tinte('laton-osc'));
  el(g, 'path', {
    d: 'M0 39H48C46 49 50 55 50 66C50 78 40 82 24 82C8 82-2 78-2 66C-2 55 2 49 0 39Z',
    fill: '#d9ecff',
    'fill-opacity': 0.2,
    stroke: '#e6f1ff',
    'stroke-opacity': 0.85,
    'stroke-width': 2,
  });
  el(g, 'path', {
    class: 'na-agua',
    d: 'M-1 62C9 58 16 65 25 61C34 58 42 64 49 61C50 76 41 80 24 80C7 80-2 76-1 62Z',
    fill: '#57b6f2',
  });
  linea(g, 'M7 48C6 56 6 63 8 69', '#fff', 2.6, { 'stroke-opacity': 0.6 });

  const malla = el(g, 'g', { class: 'na-malla' });
  const aro = { cx: -6, rx: 17, ry: 33 };
  const hilo = (d: string) => linea(malla, d, '#f3d6ee', 1.5, { 'stroke-opacity': 0.9 });
  el(malla, 'ellipse', { ...aro, fill: '#3a1d40', 'fill-opacity': 0.72 });
  for (const x of [-10, -5, 0, 5, 10]) {
    const h = 32 * Math.sqrt(1 - (x / aro.rx) ** 2);
    hilo(`M${aro.cx + x} ${-h}V${h}`);
  }
  for (const y of [-24, -16, -8, 0, 8, 16, 24]) {
    const w = 16 * Math.sqrt(1 - (y / aro.ry) ** 2);
    hilo(`M${aro.cx - w} ${y}H${aro.cx + w}`);
  }
  el(malla, 'ellipse', { ...aro, fill: 'none', stroke: TINTA, 'stroke-width': 7.5 });
  el(malla, 'ellipse', { ...aro, fill: 'none', stroke: tinte('rosa'), 'stroke-width': 5 });
}

interface OperadorDibujado {
  readonly dibujar: (g: Element) => void;
  /** What it does, in the two lines that fit beside it on the shelf. */
  readonly hace: readonly [string, string];
  /** How far down the drawing reaches: what it needs to stand on the shelf. */
  readonly pie: number;
}

export const OPERADORES: readonly Operador[] = ['map', 'tap', 'filter'];

export const DIBUJO: Readonly<Record<Operador, OperadorDibujado>> = {
  map: { dibujar: dibujarMap, hace: [$localize`cambia`, $localize`cada valor`], pie: 50 },
  tap: { dibujar: dibujarTap, hace: [$localize`mira y deja`, $localize`pasar igual`], pie: 28 },
  filter: {
    dibujar: dibujarFilter,
    hace: [$localize`frena lo que`, $localize`no cumple`],
    pie: 82,
  },
};

/** What travels along the pipe: a drop, a speed with its number, or whatever the code returned. */
export function dibujarValor(p: Element, valor: unknown): SVGGElement {
  const g = el(p, 'g');
  if (valor === 'combustible' || valor === 'agua') {
    el(g, 'path', {
      d: 'M0 -20C9 -8 14 -2 14 6A14 14 0 0 1-14 6C-14 -2-9 -8 0 -20Z',
      fill: valor === 'agua' ? '#57b6f2' : '#f7a233',
    });
    linea(g, 'M-7 7C-6 11-4 13 0 14', '#fff', 2.6, { 'stroke-opacity': 0.7 });
  } else if (typeof valor === 'number') {
    const r = 15 + valor * 0.3;
    el(g, 'circle', { r: r + 9, fill: '#ffb347', 'fill-opacity': 0.22 });
    el(g, 'circle', { r, fill: tinte('energia') });
    letra(g, String(valor), { y: r * 0.36, 'font-size': r, fill: '#4a2408' });
  } else letra(g, String(valor), { y: 7, 'font-size': 21, fill: '#f1e6ff' });
  return g;
}
