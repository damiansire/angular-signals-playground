/**
 * The mark of a planet that was not it: a house sketched in chalk where it could have been, struck
 * out with two strokes of a dry brush, and broken by them. A bare cross said "no", not what was not
 * found (Damian, 2026-12-20).
 */
import { azar } from '../../libs/azar';
import { el } from '../../libs/svg';
import { TINTA } from '../../components-draw/tripulacion/nave-del-prologo';
import { clamp01, tramo, sale, type Punto } from './lore-escena';

const r2 = (v: number): number => Math.round(v * 100) / 100;

/**
 * A stroke of a brush from `a` to `b`, painted up to `u`: it lands heavy, bows a little like a hand
 * does, and lifts off thin. `semilla` fixes its edges, so it does not boil from frame to frame.
 */
export function brochazo(a: Punto, b: Punto, ancho: number, u: number, semilla: number): string {
  const pasos = 22;
  const hasta = clamp01(u) * pasos;
  if (hasta < 1) return '';
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const largo = Math.hypot(dx, dy) || 1;
  const n = { x: -dy / largo, y: dx / largo };
  const borde = (lado: 1 | -1): Punto[] =>
    Array.from({ length: Math.floor(hasta) + 1 }, (_, i) => {
      const k = i / pasos;
      const arco = Math.sin(Math.PI * k) * ancho * 0.5;
      // Round where it lands, thin where it lifts.
      const cuerpo = Math.min(1, 0.45 + k * 5) * (1 - 0.62 * Math.pow(k, 2.4));
      const raspa = (azar(semilla + i * 7 + (lado > 0 ? 0 : 400)) - 0.5) * 0.13;
      const w = arco + lado * (ancho / 2) * (cuerpo + raspa);
      return { x: a.x + dx * k + n.x * w, y: a.y + dy * k + n.y * w };
    });
  // Through the middle of each pair of points: the edge of a wet stroke, not of torn paper.
  const contorno = [...borde(1), ...borde(-1).reverse()];
  const medio = (i: number): string => {
    const p = contorno[i];
    const q = contorno[(i + 1) % contorno.length];
    return `${r2((p.x + q.x) / 2)} ${r2((p.y + q.y) / 2)}`;
  };
  return (
    `M${medio(contorno.length - 1)}` +
    contorno.map((p, i) => `Q${r2(p.x)} ${r2(p.y)} ${medio(i)}`).join('') +
    'Z'
  );
}

export interface Marca {
  readonly g: SVGGElement;
  readonly mitades: readonly SVGGElement[];
  readonly lineas: readonly SVGPathElement[];
  readonly calor: SVGElement;
  readonly tachas: readonly SVGPathElement[];
  readonly polvo: readonly SVGCircleElement[];
  readonly r: number;
  /** The last state painted: a mark that is finished is not drawn again. */
  pintada: string;
}

/** The house in two halves, in units of its size: the strike breaks it along a crack. */
const MITADES = [
  ['M-60 6L-2-50', 'M-42-8V46H-6L4 22', 'M-30 4H-10V22H-30Z'],
  ['M-2-50L58 6', 'M42-8V46H-6', 'M10 46V20Q10 10 19 10T28 20V46'],
] as const;

export function dibujarMarca(padre: SVGGElement, x: number, y: number, r: number): Marca {
  const g = el(padre, 'g', { transform: `translate(${r2(x)} ${r2(y)})` });
  // A light in it, for as long as it could be home.
  const calor = el(g, 'circle', { r: r * 0.8, fill: 'url(#lore-luz-calida)', opacity: 0 });
  const lineas: SVGPathElement[] = [];
  const mitades = MITADES.map((trazos) => {
    const mitad = el(g, 'g');
    const casa = el(mitad, 'g', { transform: `scale(${r2(r / 92)})` });
    for (const d of trazos) {
      lineas.push(
        el(casa, 'path', {
          d,
          fill: 'none',
          stroke: '#fff3d6',
          'stroke-width': 5,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          pathLength: 1,
          'stroke-dasharray': '1 1',
          'stroke-dashoffset': 1,
          opacity: 0,
        }),
      );
    }
    return mitad;
  });
  const polvo = Array.from({ length: 14 }, (_, k) =>
    el(g, 'circle', { r: r2(r * (0.012 + azar(k + 5200) * 0.022)), fill: '#ffd9cf', opacity: 0 }),
  );
  // With the ink edge of everything else here: without it, red was lost on the lava planet.
  const tachas = [0, 1].map(() =>
    el(g, 'path', {
      fill: '#ff5a4f',
      stroke: TINTA,
      'stroke-width': r2(Math.max(2.5, r * 0.022)),
      'stroke-linejoin': 'round',
    }),
  );
  return { g, mitades, lineas, calor, tachas, polvo, r, pintada: '' };
}

/** `casa`: the house sketched, 0 to 1. `tacha`: struck out, 0 to 1. */
export function pintarMarca(m: Marca, casa: number, tacha: number): void {
  const estado = `${casa.toFixed(3)} ${tacha.toFixed(3)}`;
  if (estado === m.pintada) return;
  m.pintada = estado;
  const { r } = m;
  m.lineas.forEach((l, k) => {
    const u = sale(tramo(casa, (k % 3) * 0.28, (k % 3) * 0.28 + 0.44));
    l.setAttribute('stroke-dashoffset', String(r2(1 - u)));
    l.setAttribute('opacity', u > 0 ? String(r2(1 - 0.25 * tacha)) : '0');
  });
  const golpe1 = tramo(tacha, 0, 0.34);
  const golpe2 = tramo(tacha, 0.42, 0.76);
  m.calor.setAttribute('opacity', String(r2(0.55 * casa * (1 - golpe1))));
  // The second stroke is the one that breaks it: the halves part and tilt.
  const rota = sale(tramo(tacha, 0.58, 1));
  m.mitades.forEach((mitad, k) => {
    const s = k === 0 ? -1 : 1;
    mitad.setAttribute(
      'transform',
      `translate(${r2(s * rota * r * 0.07)} ${r2(rota * r * (k ? 0.07 : 0.02))}) rotate(${r2(s * rota * 5)})`,
    );
  });
  const a = r * 0.78;
  m.tachas[0].setAttribute(
    'd',
    brochazo({ x: -a, y: -a * 0.86 }, { x: a * 0.96, y: a * 0.94 }, r * 0.2, sale(golpe1), 31),
  );
  m.tachas[1].setAttribute(
    'd',
    brochazo({ x: a, y: -a * 0.94 }, { x: -a * 0.94, y: a }, r * 0.2, sale(golpe2), 77),
  );
  // Chalk dust knocked off by each stroke, falling.
  m.polvo.forEach((p, k) => {
    const u = tramo(tacha, k % 2 ? 0.5 : 0.1, k % 2 ? 1 : 0.62);
    const giro = azar(k + 5300) * Math.PI * 2;
    const lejos = r * (0.3 + azar(k + 5400) * 0.75) * sale(u);
    p.setAttribute('cx', String(r2(Math.cos(giro) * lejos)));
    p.setAttribute('cy', String(r2(Math.sin(giro) * lejos * 0.7 + u * u * r * 0.4)));
    p.setAttribute('opacity', String(r2(u > 0 && u < 1 ? 1 - u : 0)));
  });
}
