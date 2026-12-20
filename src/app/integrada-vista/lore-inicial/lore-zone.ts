/** Zone.js space from inside, where the lights that flee get lost: haze, currents and rocks. */
import { azar } from '../../libs/azar';
import { el } from '../../libs/svg';
import { TINTA } from '../../components-draw/tripulacion/nave-del-prologo';
import { mancha, r2 } from '../espacio-de-afuera';
import { ZONE } from './lore-escena';
import { PIEDRAS_DE_ZONE, type Piedra } from './lore-huida';

export interface ZoneDibujado {
  readonly raiz: SVGGElement;
  readonly piedras: readonly { readonly g: SVGGElement; readonly p: Piedra }[];
  readonly corrientes: readonly SVGPathElement[];
}

export function dibujarZone(padre: SVGGElement): ZoneDibujado {
  const raiz = el(padre, 'g', { opacity: 0 });
  el(raiz, 'ellipse', {
    cx: ZONE.x,
    cy: ZONE.y - 40,
    rx: 2300,
    ry: 1000,
    fill: 'url(#lore-nebulosa-zone)',
  });
  el(raiz, 'ellipse', {
    cx: ZONE.x + 620,
    cy: ZONE.y + 180,
    rx: 900,
    ry: 520,
    fill: 'url(#lore-nebulosa-zone-t)',
  });
  // Currents: long curls that turn back on themselves, so the way is never the short one.
  const corrientes = Array.from({ length: 9 }, (_, k) => {
    const x = ZONE.x - 1250 + k * 290 + (azar(k + 9100) - 0.5) * 160;
    const y = ZONE.y - 330 + azar(k + 9200) * 620;
    const s = 0.8 + azar(k + 9300) * 0.9;
    const lado = k % 2 ? -1 : 1;
    const p = (dx: number, dy: number): string => `${r2(x + dx * s)} ${r2(y + dy * s * lado)}`;
    return el(raiz, 'path', {
      d:
        `M${p(-260, 40)}C${p(-150, -90)} ${p(40, -110)} ${p(130, -20)}` +
        `C${p(190, 50)} ${p(110, 130)} ${p(40, 90)}C${p(-10, 60)} ${p(20, 5)} ${p(65, 25)}`,
      fill: 'none',
      stroke: k % 3 ? '#b79aff' : '#7fe0d0',
      'stroke-opacity': 0.3,
      'stroke-width': r2(3 + azar(k + 9400) * 3),
      'stroke-linecap': 'round',
      pathLength: 100,
      'stroke-dasharray': '46 14 22 18',
    });
  });
  const piedras = PIEDRAS_DE_ZONE.map((p) => {
    const g = el(raiz, 'g');
    el(g, 'path', {
      d: mancha(0, 0, p.r, p.semilla + 41),
      fill: 'url(#lore-roca)',
      stroke: TINTA,
      'stroke-width': 3,
    });
    el(g, 'path', {
      d: mancha(p.r * 0.2, -p.r * 0.25, p.r * 0.45, p.semilla + 53, 0.4),
      fill: '#8a7ab0',
      opacity: 0.35,
    });
    return { g, p };
  });
  return { raiz, piedras, corrientes };
}
