/**
 * The city around the programmer's building: what is on screen when the narrator says «Luego, la
 * ciudad». It used to be the lights of the planet seen from space, and no building in sight
 * (Damian, 2026-12-20). Drawn in the building's own units, around it.
 */
import { azar } from '../../libs/azar';
import { el } from '../../libs/svg';
import { TINTA } from '../../components-draw/tripulacion/nave-del-prologo';
import { clamp01, type Punto } from './lore-escena';

const r2 = (v: number): number => Math.round(v * 100) / 100;

/** The street: the buildings stand on it, and the ground curves down to both sides. */
const CALLE = 1290;
const SUELO = `M-9000 2100Q800 ${CALLE - 330} 10600 2100V4600H-9000Z`;
/** The programmer's building takes this stretch: nobody stands there. */
const SU_LUGAR = { desde: -120, hasta: 1720 } as const;

export interface LucesDeCasa {
  readonly calida: SVGPathElement;
  readonly fria: SVGPathElement;
  /** 0 → 1: how soon the cold reaches them, from the programmer's building outwards. */
  readonly frio: number;
}

export interface Ciudad {
  readonly luces: readonly LucesDeCasa[];
  readonly resplandor: SVGElement;
}

interface Torre {
  readonly x: number;
  readonly ancho: number;
  readonly techo: number;
  readonly base: number;
}

const base = (x: number): number => CALLE + Math.pow((x - 800) / 5200, 2) * 460;

/** Towers side by side from one end of the city to the other, lower toward the outskirts. */
function torres(semilla: number, lejos: boolean): readonly Torre[] {
  const r: Torre[] = [];
  let x = -6200;
  for (let k = 0; x < 7800; k++) {
    const ancho = (lejos ? 300 : 420) + azar(semilla + k * 5) * (lejos ? 260 : 420);
    const centro = x + ancho / 2;
    const afuera = Math.min(1, Math.abs(centro - 800) / 6200);
    const alto =
      (lejos ? 1500 : 700) + azar(semilla + k * 5 + 1) * (lejos ? 1150 : 1000) - afuera * 520;
    const suyo = x + ancho > SU_LUGAR.desde && x < SU_LUGAR.hasta;
    if (lejos || !suyo) r.push({ x, ancho, techo: base(centro) - alto, base: base(centro) + 90 });
    x += ancho + (lejos ? -30 : 40 + azar(semilla + k * 5 + 2) * 130);
  }
  return r;
}

/** The windows of a tower, as one path per group: hundreds of nodes would not survive the zoom. */
function ventanasDe(t: Torre, semilla: number, grupos: number, lejos: boolean): string[] {
  const w = lejos ? 44 : 62;
  const h = lejos ? 34 : 46;
  const paso: Punto = lejos ? { x: 84, y: 96 } : { x: 116, y: 122 };
  const d = Array.from({ length: grupos }, () => '');
  const columnas = Math.max(1, Math.floor((t.ancho - 40) / paso.x));
  const margen = (t.ancho - columnas * paso.x + (paso.x - w)) / 2;
  for (let f = 0; t.techo + 70 + f * paso.y < t.base - 120; f++) {
    for (let c = 0; c < columnas; c++) {
      const a = azar(semilla + f * 31 + c * 7);
      if (a > (lejos ? 0.42 : 0.62)) continue;
      const g = Math.floor(azar(semilla + f * 13 + c * 17 + 3) * grupos);
      d[g] += `M${r2(t.x + margen + c * paso.x)} ${r2(t.techo + 70 + f * paso.y)}h${w}v${h}h${-w}Z`;
    }
  }
  return d;
}

export function dibujarCiudad(padre: SVGGElement): Ciudad {
  const defs = el(padre, 'defs');
  // Its night melts at the edges: from further up it is a patch of the planet, not a card on it.
  const cielo = el(defs, 'radialGradient', { id: 'lore-cielo-de-la-ciudad' });
  for (const [o, c, a] of [
    [0, '#3a2a68', 1],
    [0.3, '#251c50', 1],
    [0.72, '#0f1233', 1],
    [1, '#0b1230', 0],
  ] as const) {
    el(cielo, 'stop', { offset: o, 'stop-color': c, 'stop-opacity': a });
  }
  const suelo = el(defs, 'linearGradient', { id: 'lore-suelo', x1: 0, y1: 0, x2: 0, y2: 1 });
  el(suelo, 'stop', { offset: 0, 'stop-color': '#171031' });
  el(suelo, 'stop', { offset: 0.35, 'stop-color': '#0d0a20' });
  el(suelo, 'stop', { offset: 1, 'stop-color': '#0b1230', 'stop-opacity': 0 });
  el(padre, 'ellipse', {
    cx: 800,
    cy: 700,
    rx: 8200,
    ry: 7800,
    fill: 'url(#lore-cielo-de-la-ciudad)',
  });
  for (let k = 0; k < 90; k++) {
    el(padre, 'circle', {
      cx: r2(-4600 + azar(k + 6100) * 10800),
      cy: r2(-2300 + azar(k + 6200) * 2300),
      r: r2(4 + azar(k + 6300) * 7),
      fill: azar(k + 6400) > 0.8 ? '#ffe2b8' : '#d6dcf4',
      opacity: r2(0.25 + azar(k + 6500) * 0.5),
    });
  }
  const luces: LucesDeCasa[] = [];
  const capa = (lejos: boolean, semilla: number): void => {
    torres(semilla, lejos).forEach((t, k) => {
      const g = el(padre, 'g');
      el(g, 'rect', {
        x: r2(t.x),
        y: r2(t.techo),
        width: r2(t.ancho),
        height: r2(t.base - t.techo),
        fill: lejos ? '#1d1844' : k % 2 ? '#221a43' : '#1c1539',
        ...(lejos ? {} : { stroke: TINTA, 'stroke-width': 10 }),
      });
      if (!lejos) {
        // A lit edge and something on the roof: a tank, an antenna, a water tower.
        el(g, 'rect', {
          x: r2(t.x - 14),
          y: r2(t.techo - 22),
          width: r2(t.ancho + 28),
          height: 28,
          fill: '#3a2b5c',
        });
        const cx = r2(t.x + t.ancho * (0.25 + azar(semilla + k + 9) * 0.5));
        if (k % 3 === 0) {
          el(g, 'path', {
            d: `M${cx} ${r2(t.techo - 20)}v-190`,
            stroke: '#3a2b5c',
            'stroke-width': 12,
          });
          el(g, 'circle', { cx, cy: r2(t.techo - 214), r: 13, fill: '#ff5d6c' });
        } else if (k % 3 === 1) {
          el(g, 'path', {
            d: `M${cx - 62} ${r2(t.techo - 20)}l12 -88h100l12 88Z`,
            fill: '#3a2b5c',
            stroke: TINTA,
            'stroke-width': 8,
          });
        }
      }
      const grupos = lejos ? 1 : 3;
      ventanasDe(t, semilla + k * 900, grupos, lejos).forEach((d, i) => {
        if (!d) return;
        const opacidad = lejos ? 0.5 : 0.95;
        const calida = el(g, 'path', { d, fill: '#ffc65c', opacity: opacidad });
        calida.dataset['luz'] = String(opacidad);
        const fria = el(g, 'path', { d, fill: '#5ff2ff', opacity: 0 });
        const dist = Math.abs(t.x + t.ancho / 2 - 800) / 4200;
        luces.push({
          calida,
          fria,
          frio: clamp01(dist * 0.85 + i * 0.07 + azar(semilla + k * 3 + i) * 0.08),
        });
      });
    });
  };
  capa(true, 7000);
  // Haze between the far towers and the near ones: warm streets first, the AI's cold light after.
  el(padre, 'ellipse', {
    cx: 800,
    cy: CALLE,
    rx: 5600,
    ry: 620,
    fill: 'url(#lore-luz-calida)',
    opacity: 0.55,
  });
  const resplandor = el(padre, 'ellipse', {
    cx: 800,
    cy: CALLE - 120,
    rx: 6200,
    ry: 1300,
    fill: 'url(#lore-luz-fria)',
    opacity: 0,
  });
  el(padre, 'path', { d: SUELO, fill: 'url(#lore-suelo)' });
  capa(false, 8000);
  return { luces, resplandor };
}
