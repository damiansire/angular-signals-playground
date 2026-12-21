/**
 * The drawings of the opening lore, built once as SVG and returned with handles to the parts that
 * move. Nothing here knows about time: `lore-inicial.ts` moves the handles with the numbers of
 * `lore-escena.ts`.
 *
 * One colour code runs through the whole film: amber is people, cyan is the AI. The programmer's
 * lamp and mug, the lit windows, the cities, the lights that flee and the fleet's windows are all
 * the same amber; the monitor's face, the cold windows and the grid over the planet, the same cyan.
 */
import { azar } from '../../libs/azar';
import { el, type Atributos } from '../../libs/svg';
import {
  TINTA,
  dibujarNave,
  gradientesDeNaves,
  type NaveDibujada,
} from '../../components-draw/tripulacion/nave-del-prologo';
import {
  CASA_EN_EL_CIELO,
  CIELO_DE_AFUERA,
  NEBULOSAS_DE_AFUERA,
  SILUETAS_DE_AFUERA,
  TINTES_DE_NEBULOSA,
  dibujarFlotaLejana,
  estrellasCercanas,
  estrellasDeAfuera,
  mancha,
  piedrasDeAfuera,
  r2,
} from '../espacio-de-afuera';
import { dibujarCiudad, type Ciudad as Ciudades } from './lore-ciudad';
import {
  dibujarAyudaDelTab,
  dibujarEstampado,
  dibujarMano,
  dibujarPoster,
  dibujarTaza,
  type AyudaDelTab,
} from './lore-detalles';
import { dibujarMarca, type Marca } from './lore-marca';
import {
  ALTO,
  ANCHO,
  CURSOR_EN_EL_CUARTO,
  FICHAS_SIN_NOMBRE,
  HANGAR,
  SKILLS_DE_ANGULAR,
  TEMAS_DE_LAS_SKILLS,
  URL_DE_LAS_SKILLS,
  type TipoDeFicha,
  PLANETA,
  PLANETAS_DE_PASO,
  PLANETA_MUERTO,
  REJA_DEL_EDIFICIO,
  VENTANA,
  VENTANA_EN_EL_EDIFICIO,
  ciudadesDelPlaneta,
  ventanasDelEdificio,
  type Ciudad,
  type Punto,
  type VentanaDelEdificio,
} from './lore-escena';

export const CALIDO = '#ffc65c';
export const CALIDO_CLARO = '#ffe08a';
export const FRIO = '#5ff2ff';
export const FRIO_CLARO = '#c4fbff';
const P = 'lore';

/** The whole scene outside the viewBox too: a screen wider than 16:9 sees more world, not a band. */
const TODO = { x: -1600, y: -900, width: ANCHO * 3, height: ALTO * 3 };

function gradientes(defs: SVGDefsElement): void {
  const lineal = (
    id: string,
    paradas: readonly (readonly [number, string, number?])[],
    a: Atributos = {},
  ): void => {
    const g = el(defs, 'linearGradient', { id: `${P}-${id}`, ...a });
    for (const [o, c, op] of paradas)
      el(g, 'stop', { offset: o, 'stop-color': c, 'stop-opacity': op ?? 1 });
  };
  const radial = (
    id: string,
    paradas: readonly (readonly [number, string, number?])[],
    a: Atributos = {},
  ): void => {
    const g = el(defs, 'radialGradient', { id: `${P}-${id}`, ...a });
    for (const [o, c, op] of paradas)
      el(g, 'stop', { offset: o, 'stop-color': c, 'stop-opacity': op ?? 1 });
  };
  const vertical = { x1: 0, y1: 0, x2: 0, y2: 1 };
  // The room: a night wall, the monitor's cold light and the lamp's warm one.
  lineal(
    'pared',
    [
      [0, '#231a3d'],
      [1, '#140f26'],
    ],
    vertical,
  );
  lineal(
    'mesa',
    [
      [0, '#5c4061'],
      [1, '#2c1e33'],
    ],
    vertical,
  );
  radial('brillo-monitor', [
    [0, '#5fb8ff', 0.36],
    [0.5, '#4a7fd6', 0.12],
    [1, '#4a7fd6', 0],
  ]);
  lineal(
    'cono',
    [
      [0, '#ffd27a', 0.55],
      [1, '#ffd27a', 0],
    ],
    vertical,
  );
  radial('charco', [
    [0, '#ffd27a', 0.45],
    [1, '#ffd27a', 0],
  ]);
  lineal(
    'buzo',
    [
      [0, '#7a62b8'],
      [1, '#3a2d66'],
    ],
    vertical,
  );
  lineal(
    'pelo',
    [
      [0, '#4a2f45'],
      [1, '#24172b'],
    ],
    vertical,
  );
  radial('ia-halo', [
    [0, FRIO, 0.55],
    [1, FRIO, 0],
  ]);
  // The building and the city.
  lineal(
    'fachada',
    [
      [0, '#2f2650'],
      [1, '#1b1533'],
    ],
    vertical,
  );
  radial('ventana-calida', [
    [0, '#fff0c2'],
    [0.6, CALIDO],
    [1, '#e0903a'],
  ]);
  radial('ventana-fria', [
    [0, '#effeff'],
    [0.6, FRIO],
    [1, '#2fa9c9'],
  ]);
  radial('luz-calida', [
    [0, CALIDO, 0.5],
    [1, CALIDO, 0],
  ]);
  radial('luz-fria', [
    [0, FRIO, 0.45],
    [1, FRIO, 0],
  ]);
  // The Earth: lit from the left, the cities on its night side.
  radial(
    'tierra',
    [
      [0, '#5fb0d8'],
      [0.45, '#2e6c9e'],
      [1, '#152a52'],
    ],
    { cx: 0.28, cy: 0.34, r: 0.85 },
  );
  radial(
    'noche',
    [
      [0.35, '#0b1230', 0],
      [0.62, '#0b1230', 0.82],
      [1, '#070b1f', 0.96],
    ],
    { cx: 0.2, cy: 0.32, r: 0.95 },
  );
  radial('atmosfera', [
    [0.86, '#7fd6ff', 0.5],
    [1, '#7fd6ff', 0],
  ]);
  lineal(
    'espacio-de-la-tierra',
    [
      [0, '#090a1c'],
      [0.6, '#0b1030'],
      [1, '#110c2c'],
    ],
    { ...vertical, gradientUnits: 'userSpaceOnUse', y1: -1800, y2: 1400 },
  );
  radial('nebulosa-zone', [
    [0, '#8a5ad0', 0.5],
    [0.6, '#5a3aa0', 0.18],
    [1, '#5a3aa0', 0],
  ]);
  radial('nebulosa-zone-t', [
    [0, '#2f9a80', 0.38],
    [1, '#2f9a80', 0],
  ]);
  // The fleet.
  lineal(
    'casco',
    [
      [0, '#7a6aa0'],
      [0.45, '#4b3c74'],
      [1, '#231a3d'],
    ],
    vertical,
  );
  lineal(
    'modulo',
    [
      [0, '#8a7ab4'],
      [1, '#3a2d5c'],
    ],
    vertical,
  );
  radial(
    'cupula',
    [
      [0, '#c9f2ff', 0.5],
      [1, '#5fb8ff', 0.15],
    ],
    { cx: 0.35, cy: 0.3 },
  );
  radial('motor', [
    [0, '#fff3cf'],
    [0.4, '#ffb877', 0.8],
    [1, '#ff7a4a', 0],
  ]);
  radial(
    'lava',
    [
      [0, '#ffd08a'],
      [0.4, '#e2553a'],
      [1, '#5a1626'],
    ],
    { cx: 0.35, cy: 0.3 },
  );
  radial(
    'hielo',
    [
      [0, '#f4ffff'],
      [0.5, '#9fd8ec'],
      [1, '#3d6a8c'],
    ],
    { cx: 0.35, cy: 0.3 },
  );
  radial(
    'muerto',
    [
      [0, '#b8a898'],
      [0.5, '#7d6e66'],
      [1, '#2f2630'],
    ],
    { cx: 0.62, cy: 0.32, r: 0.9 },
  );
  lineal('cielo-afuera', CIELO_DE_AFUERA, {
    ...vertical,
    gradientUnits: 'userSpaceOnUse',
    y2: ALTO,
  });
  for (const [k, n] of Object.entries(TINTES_DE_NEBULOSA)) {
    radial(`nebulosa-${k}`, [
      [0, n.color, n.centro],
      [1, n.color, 0],
    ]);
  }
  lineal('roca', [
    [0, '#4e4466'],
    [1, '#191329'],
  ]);
  radial('destello', [
    [0, '#ffffff', 1],
    [0.3, '#fff4de', 0.6],
    [1, '#fff4de', 0],
  ]);
  // The hill's last flash (`.ini__destello`) in the film's terms: the film opens on it, so it must
  // be the same light, cream at the heart and pink around it, fading at its visible edge.
  radial('destello-de-la-colina', [
    [0, '#fff4e2', 0.95],
    [0.47, '#ff8cc8', 0.35],
    [1, '#ff8cc8', 0],
  ]);
  gradientesDeNaves(defs, P);
}

/* ── the room ─────────────────────────────────────────────────────────────────────────────────── */

export interface Cuarto {
  readonly raiz: SVGGElement;
  readonly codigo: SVGGElement;
  readonly cursor: SVGRectElement;
  /** How far the caret goes once the suggestion is taken: to the end of what the AI wrote. */
  readonly trasAceptar: Punto;
  /** The AI's suggestion, grey until Tab, then coloured. */
  readonly sugerencia: SVGGElement;
  readonly sugerenciaAceptada: SVGGElement;
  /** What to press while the suggestion waits, for whoever plays. */
  readonly ayuda: AyudaDelTab;
  readonly caraIA: SVGGElement;
  readonly bocaIA: SVGPathElement;
  readonly ojosIA: SVGGElement;
  readonly haloIA: SVGCircleElement;
  readonly chispasIA: SVGGElement;
  readonly programador: SVGGElement;
  readonly cabeza: SVGGElement;
  readonly mechon: SVGPathElement;
  readonly mano: SVGGElement;
  readonly dedos: readonly SVGGElement[];
  readonly silla: SVGGElement;
  readonly lampara: SVGGElement;
  readonly vapor: readonly SVGPathElement[];
  readonly nota: SVGGElement;
  /** The skill cards in flight, from the keyboard to the AI. */
  readonly fichas: readonly {
    readonly g: SVGGElement;
    readonly tipo: TipoDeFicha;
    readonly k: number;
  }[];
  /** Warm wash while someone is there; cold one after. */
  readonly calida: SVGGElement;
  readonly fria: SVGRectElement;
}

const COLORES_DE_CODIGO = ['#ff8ac9', '#7fd6bd', '#ffc65c', '#c9b6ea', '#8fb3ff', '#f2a58e'];
/** The line where the caret writes, and where the suggestion continues it. */
const RENGLON_DEL_CURSOR = 6;
const RENGLON = 24;
const CODIGO_X = 684;
const CODIGO_Y = 268;

function renglonDeCodigo(
  padre: SVGGElement,
  k: number,
  y: number,
  color: (i: number) => string,
  opacidad = 1,
  hasta = Infinity,
): number {
  const sangria = [0, 1, 2, 2, 1, 2, 3, 2, 1, 0][k % 10];
  let x = CODIGO_X + sangria * 22;
  const piezas = 2 + Math.floor(azar(k * 3 + 7) * 3);
  for (let i = 0; i < piezas; i++) {
    const w = 18 + azar(k * 7 + i * 13) * 62;
    if (x + w > hasta) break;
    el(padre, 'rect', {
      x: r2(x),
      y: y - 5,
      width: r2(w),
      height: 10,
      rx: 4,
      fill: color(k + i),
      opacity: opacidad,
    });
    x += w + 9;
  }
  return x;
}

export function dibujarCuarto(padre: SVGGElement, tactil = false): Cuarto {
  const raiz = el(padre, 'g');
  el(raiz, 'rect', { width: ANCHO, height: ALTO, fill: `url(#${P}-pared)` });
  // A shelf and a poster: someone lives here.
  const estante = el(raiz, 'g', { transform: 'translate(110 170)' });
  el(estante, 'rect', { x: 0, y: 80, width: 330, height: 12, rx: 3, fill: '#3a2b4f' });
  for (let k = 0; k < 9; k++) {
    const h = 48 + azar(k + 60) * 30;
    el(estante, 'rect', {
      x: 10 + k * 34,
      y: 80 - h,
      width: 26,
      height: h,
      rx: 3,
      fill: ['#6b4f8a', '#a25a74', '#4f7a8a', '#8a7a4f'][k % 4],
      opacity: 0.75,
    });
  }
  dibujarPoster(raiz);

  // The monitor's light on the wall, behind it.
  el(raiz, 'ellipse', { cx: 880, cy: 400, rx: 520, ry: 330, fill: `url(#${P}-brillo-monitor)` });

  // The lamp, its cone and the warm pool on the desk.
  const lampara = el(raiz, 'g');
  el(lampara, 'path', { d: 'M1262 452L1338 452 1500 660 1110 660Z', fill: `url(#${P}-cono)` });
  el(lampara, 'ellipse', { cx: 1300, cy: 664, rx: 230, ry: 30, fill: `url(#${P}-charco)` });
  el(lampara, 'circle', { cx: 1300, cy: 452, r: 22, fill: '#fff3cf', opacity: 0.9 });
  el(raiz, 'path', {
    d: 'M1410 650L1420 560 1330 440',
    fill: 'none',
    stroke: '#3a2b4f',
    'stroke-width': 9,
    'stroke-linecap': 'round',
  });
  el(raiz, 'path', {
    d: 'M1252 455C1256 410 1290 390 1320 396C1350 402 1366 430 1350 462Z',
    fill: '#e07a5f',
    stroke: TINTA,
    'stroke-width': 3,
  });
  el(raiz, 'ellipse', { cx: 1415, cy: 654, rx: 46, ry: 10, fill: '#3a2b4f' });

  // The desk.
  el(raiz, 'path', { d: 'M-20 650L1620 650 1620 920-20 920Z', fill: `url(#${P}-mesa)` });
  el(raiz, 'path', {
    d: 'M-20 652L1620 652',
    stroke: '#8a6a8a',
    'stroke-opacity': 0.6,
    'stroke-width': 4,
  });

  // The mug, with its steam: while there is steam, someone is drinking it.
  const vapor = dibujarTaza(raiz);

  // The plant: every desk that is used has one.
  const planta = el(raiz, 'g', { transform: 'translate(1530 650)' });
  for (let k = 0; k < 6; k++) {
    const a = -150 + k * 24;
    el(planta, 'path', {
      d: `M0 0Q${r2(Math.cos((a * Math.PI) / 180) * 40)} ${r2(Math.sin((a * Math.PI) / 180) * 70)} ${r2(Math.cos((a * Math.PI) / 180) * 70)} ${r2(Math.sin((a * Math.PI) / 180) * 110)}`,
      fill: 'none',
      stroke: k % 2 ? '#4f9a6a' : '#6fbf86',
      'stroke-width': 14,
      'stroke-linecap': 'round',
    });
  }
  el(planta, 'path', {
    d: 'M-40 -6L40 -6 32 50-32 50Z',
    fill: '#c0603a',
    stroke: TINTA,
    'stroke-width': 3,
  });

  // The monitor.
  el(raiz, 'rect', { x: 862, y: 540, width: 40, height: 80, fill: '#2a2440' });
  el(raiz, 'ellipse', {
    cx: 882,
    cy: 640,
    rx: 96,
    ry: 14,
    fill: '#2a2440',
    stroke: TINTA,
    'stroke-width': 3,
  });
  el(raiz, 'rect', {
    x: 640,
    y: 220,
    width: 484,
    height: 324,
    rx: 16,
    fill: '#1d1a2a',
    stroke: TINTA,
    'stroke-width': 4,
  });
  const pantalla = el(raiz, 'g');
  el(pantalla, 'rect', { x: 656, y: 236, width: 452, height: 292, rx: 6, fill: '#0b1022' });
  const recorte = el(el(raiz, 'defs'), 'clipPath', { id: `${P}-pantalla` });
  el(recorte, 'rect', { x: 656, y: 258, width: 452, height: 270 });
  // A browser tab over the code: where the skills come from (angular.dev/ai/agent-skills).
  el(pantalla, 'rect', { x: 656, y: 236, width: 452, height: 22, rx: 6, fill: '#1a2142' });
  el(pantalla, 'path', {
    d: 'M664 258L670 241Q672 238 676 238L884 238Q888 238 890 241L896 258Z',
    fill: '#0b1022',
  });
  el(pantalla, 'circle', { cx: 684, cy: 248, r: 4.5, fill: '#ff5d8a' });
  const url = el(pantalla, 'text', {
    x: 694,
    y: 252,
    fill: '#c9d6ff',
    'font-size': 11.5,
    'font-family': "'JetBrains Mono', ui-monospace, monospace",
  });
  url.textContent = URL_DE_LAS_SKILLS;
  const enPantalla = el(pantalla, 'g', { 'clip-path': `url(#${P}-pantalla)` });
  const codigo = el(enPantalla, 'g');
  const color = (k: number): string => COLORES_DE_CODIGO[k % COLORES_DE_CODIGO.length];
  // Lines above the caret, written; then the ones the empty chair writes on its own, below.
  let finDelCursor = CODIGO_X;
  for (let k = 0; k < 46; k++) {
    if (k === RENGLON_DEL_CURSOR + 1 || k === RENGLON_DEL_CURSOR + 2) continue;
    const y = CODIGO_Y + k * RENGLON;
    const fin = renglonDeCodigo(codigo, k, y, color, 1, k === RENGLON_DEL_CURSOR ? 830 : Infinity);
    if (k === RENGLON_DEL_CURSOR) {
      // The caret's line runs right up to it: the first thing seen is someone mid-sentence.
      el(codigo, 'rect', {
        x: r2(fin),
        y: y - 5,
        width: r2(CURSOR_EN_EL_CUARTO.x - 8 - fin),
        height: 10,
        rx: 4,
        fill: color(k + 5),
      });
      finDelCursor = CURSOR_EN_EL_CUARTO.x - 8;
    }
  }
  const yCursor = CODIGO_Y + RENGLON_DEL_CURSOR * RENGLON;
  let finDeLoAceptado = 0;
  const sugerencia = el(codigo, 'g');
  const sugerenciaAceptada = el(codigo, 'g', { opacity: 0 });
  for (const g of [sugerencia, sugerenciaAceptada]) {
    const gris = g === sugerencia;
    let x = finDelCursor + 14; // Past the caret, which stands where the writing stopped.
    for (let i = 0; i < 2; i++) {
      const w = 30 + i * 26;
      el(g, 'rect', {
        x: r2(x),
        y: yCursor - 5,
        width: w,
        height: 10,
        rx: 4,
        fill: gris ? '#8fa3c8' : color(i + 3),
        opacity: gris ? 0.38 : 1,
      });
      x += w + 9;
    }
    for (let k = 1; k <= 2; k++) {
      finDeLoAceptado = renglonDeCodigo(
        g,
        RENGLON_DEL_CURSOR + k + 20,
        yCursor + k * RENGLON,
        gris ? () => '#8fa3c8' : color,
        gris ? 0.38 : 1,
      );
    }
  }
  const cursor = el(codigo, 'rect', {
    x: CURSOR_EN_EL_CUARTO.x - 2,
    y: CURSOR_EN_EL_CUARTO.y - 9,
    width: 4,
    height: 18,
    rx: 1.5,
    fill: '#e8f4ff',
  });
  // Over the code and not in it: the code scrolls, the hint is for whoever plays.
  const ayuda = dibujarAyudaDelTab(pantalla, tactil);
  // The AI: a small friendly face in the corner of the screen.
  const caraIA = el(pantalla, 'g', { transform: 'translate(1062 484)' });
  const haloIA = el(caraIA, 'circle', { r: 46, fill: `url(#${P}-ia-halo)`, opacity: 0.6 });
  el(caraIA, 'rect', {
    x: -24,
    y: -24,
    width: 48,
    height: 48,
    rx: 15,
    fill: '#123a4a',
    stroke: FRIO,
    'stroke-width': 2.5,
  });
  const ojosIA = el(caraIA, 'g');
  for (const x of [-8, 8])
    el(ojosIA, 'ellipse', { cx: x, cy: -5, rx: 3.4, ry: 4.4, fill: FRIO_CLARO });
  const bocaIA = el(caraIA, 'path', {
    fill: 'none',
    stroke: FRIO_CLARO,
    'stroke-width': 3,
    'stroke-linecap': 'round',
  });
  const chispasIA = el(caraIA, 'g', { opacity: 0 });
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
    el(chispasIA, 'path', {
      d: `M${r2(Math.cos(a) * 30)} ${r2(Math.sin(a) * 30)}L${r2(Math.cos(a) * 40)} ${r2(Math.sin(a) * 40)}`,
      stroke: FRIO_CLARO,
      'stroke-width': 3,
      'stroke-linecap': 'round',
    });
  }
  // Sticky notes on the bezel: one of them falls when nobody is there to press it back.
  el(raiz, 'rect', {
    x: 1086,
    y: 206,
    width: 30,
    height: 30,
    fill: '#ffe27a',
    transform: 'rotate(6 1101 221)',
  });
  const nota = el(raiz, 'g');
  el(nota, 'rect', { x: 1092, y: 246, width: 28, height: 28, fill: '#ff9ec4' });
  el(nota, 'path', { d: 'M1098 256h16M1098 264h10', stroke: '#c2185b', 'stroke-width': 2.4 });

  // The chair and the programmer, from behind.
  const silla = el(raiz, 'g', { transform: 'translate(470 0)' });
  el(silla, 'path', {
    d: 'M-140 940L-150 640C-150 590-120 568-60 566L60 566C120 568 150 590 150 640L140 940Z',
    fill: '#2a2440',
    stroke: TINTA,
    'stroke-width': 4,
  });
  el(silla, 'path', {
    d: 'M-120 640C-110 600-80 590-40 590',
    fill: 'none',
    stroke: '#5a4a80',
    'stroke-width': 6,
    'stroke-linecap': 'round',
  });
  const teclado = el(raiz, 'g');
  el(teclado, 'rect', {
    x: 706,
    y: 676,
    width: 300,
    height: 22,
    rx: 6,
    fill: '#3d3456',
    stroke: TINTA,
    'stroke-width': 3,
  });
  for (let k = 0; k < 12; k++) {
    el(teclado, 'rect', { x: 716 + k * 24, y: 681, width: 18, height: 6, rx: 2, fill: '#5a4a80' });
  }
  // The programmer, from behind and a little to the side, turned to the screen. Drawn again on
  // 2026-12-19 (Damian: «se ve extraña la persona… hacerlo más cool»): before, a smooth oval of a
  // head, headphones that read as a collar and a straight tube of an arm.
  const programador = el(raiz, 'g');
  // The hoodie, leaning a little toward the keyboard on the right.
  el(programador, 'path', {
    d: 'M300 930C296 820 318 730 372 694C404 674 438 664 470 664C514 664 562 676 596 702C642 736 654 830 650 930Z',
    fill: `url(#${P}-buzo)`,
    stroke: TINTA,
    'stroke-width': 4,
  });
  // Angular's shield printed on the back: someone who teaches it.
  dibujarEstampado(programador);
  // The fold down the back and the shoulder blade, so it is a body and not a sheet.
  el(programador, 'path', {
    d: 'M470 724C466 790 468 860 474 930',
    fill: 'none',
    stroke: '#2e2350',
    'stroke-width': 5,
    'stroke-linecap': 'round',
    opacity: 0.55,
  });
  el(programador, 'path', {
    d: 'M362 760C382 800 420 820 450 818',
    fill: 'none',
    stroke: '#2e2350',
    'stroke-width': 4,
    'stroke-linecap': 'round',
    opacity: 0.45,
  });
  // The monitor's cold light along the edge that faces it.
  el(programador, 'path', {
    d: 'M560 682C606 696 640 730 648 806',
    fill: 'none',
    stroke: '#a9c4ff',
    'stroke-width': 5,
    'stroke-linecap': 'round',
    opacity: 0.5,
  });
  // The nape, under the hair.
  el(programador, 'path', {
    d: 'M438 630L502 630 506 690 434 690Z',
    fill: '#d99f7a',
    stroke: TINTA,
    'stroke-width': 3,
  });
  // The hood, down, bunched round the neck.
  el(programador, 'path', {
    d: 'M380 694C384 656 428 640 470 640C514 640 554 656 560 694C546 722 504 734 470 734C436 734 394 722 380 694Z',
    fill: '#5a4690',
    stroke: TINTA,
    'stroke-width': 3.5,
  });
  el(programador, 'path', {
    d: 'M424 690C440 676 500 676 516 690C498 700 442 700 424 690Z',
    fill: '#3f3170',
  });
  el(programador, 'path', {
    d: 'M396 684C410 662 440 652 466 650',
    fill: 'none',
    stroke: '#8f7acf',
    'stroke-width': 4,
    'stroke-linecap': 'round',
    opacity: 0.7,
  });
  // The arm reaching for the keyboard: shoulder, elbow out, the forearm up to the wrist.
  const brazo = 'M598 716C636 728 664 762 664 790C696 762 720 718 740 690';
  el(programador, 'path', {
    d: brazo,
    fill: 'none',
    stroke: TINTA,
    'stroke-width': 52,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  el(programador, 'path', {
    d: brazo,
    fill: 'none',
    stroke: '#5a4a8a',
    'stroke-width': 44,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  // The cuff, a darker band before the hand.
  el(programador, 'path', {
    d: 'M728 704L740 689',
    fill: 'none',
    stroke: '#3a2d66',
    'stroke-width': 40,
    'stroke-linecap': 'butt',
  });
  const { mano, dedos } = dibujarMano(programador);

  const cabeza = el(programador, 'g');
  // The head's shadow on the hood.
  el(cabeza, 'ellipse', { cx: 470, cy: 664, rx: 66, ry: 12, fill: '#1c1436', opacity: 0.5 });
  // A bit of cheek and jaw on the screen side: three quarters from behind, not a ball.
  el(cabeza, 'path', {
    d: 'M530 600C556 612 560 640 540 664C526 670 512 668 506 660Z',
    fill: '#e9b48f',
    stroke: TINTA,
    'stroke-width': 3,
  });
  // The hair: rounder at the crown, messy at the edges, short at the nape.
  el(cabeza, 'path', {
    d: 'M400 640C380 614 378 566 388 534C398 500 432 480 470 480C512 480 548 502 558 540C566 570 562 606 548 630L540 650 528 642 520 660 506 648 494 666 482 652 470 668 458 652 446 664 436 648 424 658 418 640 406 650Z',
    fill: `url(#${P}-pelo)`,
    stroke: TINTA,
    'stroke-width': 4,
    'stroke-linejoin': 'round',
  });
  // Tufts sticking out where the headphones press the hair, short and lying down.
  el(cabeza, 'path', {
    d: 'M390 548C378 546 372 538 372 528C382 534 392 534 398 532ZM552 528C562 518 574 516 582 520C574 526 566 534 560 542Z',
    fill: '#3a2438',
    stroke: TINTA,
    'stroke-width': 3,
    'stroke-linejoin': 'round',
  });
  // Locks drawn into it, and the screen's light on the side that faces it.
  el(cabeza, 'path', {
    d: 'M424 520C444 502 486 498 512 512M410 576C420 600 418 620 408 634M500 600C508 622 506 640 498 652',
    fill: 'none',
    stroke: '#6b4462',
    'stroke-width': 4,
    'stroke-linecap': 'round',
    opacity: 0.8,
  });
  el(cabeza, 'path', {
    d: 'M520 498C548 514 562 548 560 584',
    fill: 'none',
    stroke: '#9fc0ff',
    'stroke-width': 5,
    'stroke-linecap': 'round',
    opacity: 0.45,
  });
  const mechon = el(cabeza, 'path', {
    fill: 'none',
    stroke: '#24172b',
    'stroke-width': 7,
    'stroke-linecap': 'round',
  });
  // The headphones on, in the people's amber: the band over the crown, a cup on each ear.
  el(cabeza, 'path', {
    d: 'M392 584C380 510 424 470 474 470C530 470 568 510 562 590',
    fill: 'none',
    stroke: TINTA,
    'stroke-width': 15,
    'stroke-linecap': 'round',
  });
  el(cabeza, 'path', {
    d: 'M392 584C380 510 424 470 474 470C530 470 568 510 562 590',
    fill: 'none',
    stroke: '#eb9b3c',
    'stroke-width': 9,
    'stroke-linecap': 'round',
  });
  el(cabeza, 'path', {
    d: 'M412 512C432 486 462 478 488 478',
    fill: 'none',
    stroke: '#ffd08a',
    'stroke-width': 3,
    'stroke-linecap': 'round',
  });
  el(cabeza, 'rect', {
    x: 374,
    y: 572,
    width: 26,
    height: 44,
    rx: 12,
    fill: '#c87a2a',
    stroke: TINTA,
    'stroke-width': 3,
  });
  el(cabeza, 'rect', {
    x: 548,
    y: 570,
    width: 32,
    height: 50,
    rx: 14,
    fill: '#eb9b3c',
    stroke: TINTA,
    'stroke-width': 3,
  });
  el(cabeza, 'path', {
    d: 'M560 580V610',
    stroke: '#ffd08a',
    'stroke-width': 4,
    'stroke-linecap': 'round',
  });
  // A light on the cup, warm: cyan is the AI's colour, never the people's.
  el(cabeza, 'circle', { cx: 570, cy: 612, r: 3, fill: CALIDO_CLARO });

  const fichas = dibujarFichas(raiz);

  const calida = el(raiz, 'g');
  el(calida, 'rect', { width: ANCHO, height: ALTO, fill: '#ffb877', opacity: 0.06 });
  const fria = el(raiz, 'rect', { width: ANCHO, height: ALTO, fill: '#0a1a3a', opacity: 0 });
  return {
    raiz,
    codigo,
    cursor,
    trasAceptar: {
      x: finDeLoAceptado - CURSOR_EN_EL_CUARTO.x,
      y: yCursor + 2 * RENGLON - CURSOR_EN_EL_CUARTO.y,
    },
    sugerencia,
    sugerenciaAceptada,
    ayuda,
    caraIA,
    bocaIA,
    ojosIA,
    haloIA,
    chispasIA,
    programador,
    cabeza,
    mechon,
    mano,
    dedos,
    silla,
    lampara,
    vapor,
    nota,
    fichas,
    calida,
    fria,
  };
}

const MONO = "'JetBrains Mono', ui-monospace, monospace";

/**
 * The cards the programmers teach with: the two Angular skills as SKILL.md sheets, their topics as
 * chips, and a flurry of blank sheets. Each is drawn at the origin and placed every frame.
 */
function dibujarFichas(
  padre: SVGGElement,
): { readonly g: SVGGElement; readonly tipo: TipoDeFicha; readonly k: number }[] {
  const capa = el(padre, 'g');
  const hoja = (g: SVGGElement): void => {
    el(g, 'path', {
      d: 'M-72 -32H58L72 -18V32H-72Z',
      fill: '#f7f0e6',
      stroke: TINTA,
      'stroke-width': 3,
      'stroke-linejoin': 'round',
    });
    el(g, 'path', { d: 'M58 -32V-18H72', fill: '#d9cbb8', stroke: TINTA, 'stroke-width': 2 });
  };
  const fichas: { g: SVGGElement; tipo: TipoDeFicha; k: number }[] = [];
  for (let k = 0; k < FICHAS_SIN_NOMBRE; k++) {
    const g = el(capa, 'g', { opacity: 0 });
    hoja(g);
    for (let r = 0; r < 3; r++) {
      el(g, 'rect', {
        x: -56,
        y: -16 + r * 14,
        width: 60 + azar(k * 3 + r) * 50,
        height: 6,
        rx: 3,
        fill: COLORES_DE_CODIGO[(k + r) % COLORES_DE_CODIGO.length],
      });
    }
    fichas.push({ g, tipo: 'blanca', k });
  }
  TEMAS_DE_LAS_SKILLS.forEach((tema, k) => {
    const g = el(capa, 'g', { opacity: 0 });
    const ancho = 30 + tema.length * 10.5;
    el(g, 'rect', {
      x: -ancho / 2,
      y: -19,
      width: ancho,
      height: 38,
      rx: 19,
      fill: '#1b2a4a',
      stroke: COLORES_DE_CODIGO[k % COLORES_DE_CODIGO.length],
      'stroke-width': 3,
    });
    const txt = el(g, 'text', {
      y: 6,
      'text-anchor': 'middle',
      fill: '#f4f0ff',
      'font-size': 17,
      'font-weight': 700,
      'font-family': MONO,
    });
    txt.textContent = tema;
    fichas.push({ g, tipo: 'tema', k });
  });
  SKILLS_DE_ANGULAR.forEach((nombre, k) => {
    const g = el(capa, 'g', { opacity: 0 });
    hoja(el(g, 'g', { transform: 'scale(1.5 1.25)' }));
    const titulo = el(g, 'text', {
      x: -92,
      y: -14,
      fill: '#c2185b',
      'font-size': 14,
      'font-weight': 800,
      'font-family': MONO,
    });
    titulo.textContent = 'SKILL.md';
    const txt = el(g, 'text', {
      x: -92,
      y: 14,
      fill: TINTA,
      'font-size': 17,
      'font-weight': 700,
      'font-family': MONO,
    });
    txt.textContent = nombre;
    fichas.push({ g, tipo: 'skill', k });
  });
  return fichas;
}

/* ── the building ─────────────────────────────────────────────────────────────────────────────── */

export interface VentanaDibujada extends VentanaDelEdificio {
  readonly vidrio: SVGRectElement;
  readonly brillo: SVGEllipseElement;
  /** Someone at their desk: they get up and leave when the window goes cold. */
  readonly persona: SVGGElement | null;
  /** The AI's face, lighting up on the screen that is left. */
  readonly cara: SVGGElement | null;
}

export interface Edificio {
  readonly raiz: SVGGElement;
  readonly ventanas: readonly VentanaDibujada[];
  /** All of them but his: out of sight while the narrator speaks of one window. */
  readonly vecinas: SVGGElement;
  readonly antenas: readonly SVGCircleElement[];
  readonly ciudad: Ciudades;
}

function ventanaConVida(g: SVGGElement, v: Pick<VentanaDelEdificio, 'x' | 'y' | 'detalle'>): void {
  const { ancho, alto } = VENTANA;
  if (v.detalle === 'planta') {
    el(g, 'path', {
      d: `M${v.x + 16} ${v.y + alto}q4 -34 22 -40M${v.x + 26} ${v.y + alto}q10 -26 30 -26`,
      stroke: '#2f5a3a',
      'stroke-width': 7,
      fill: 'none',
      'stroke-linecap': 'round',
    });
  } else if (v.detalle === 'gato') {
    el(g, 'path', {
      d: `M${v.x + ancho - 46} ${v.y + alto}c0 -20 6 -30 14 -32l2 -8 5 6 5 -6 2 8c8 2 12 12 12 32Z`,
      fill: '#2b1b33',
    });
  } else if (v.detalle === 'cortina') {
    el(g, 'path', {
      d: `M${v.x} ${v.y}h${ancho * 0.36}c-8 30 -2 60 -12 ${alto}H${v.x}Z`,
      fill: '#a25a74',
      opacity: 0.7,
    });
  } else if (v.detalle === 'tele') {
    el(g, 'rect', {
      x: v.x + ancho * 0.55,
      y: v.y + alto * 0.45,
      width: 36,
      height: 24,
      rx: 3,
      fill: '#8fb3ff',
      opacity: 0.7,
    });
  }
}

/** A silhouette at a desk, in the window's left pane. */
function alguienEnLaVentana(g: SVGGElement, v: Pick<VentanaDelEdificio, 'x' | 'y'>): SVGGElement {
  const { ancho, alto } = VENTANA;
  const x = v.x + ancho * 0.3;
  const persona = el(g, 'g');
  el(persona, 'path', {
    d: `M${x - 20} ${v.y + alto}c0 -22 8 -30 20 -30s20 8 20 30Z`,
    fill: '#2b1b33',
  });
  el(persona, 'circle', { cx: x, cy: v.y + alto - 40, r: 11, fill: '#2b1b33' });
  return persona;
}

/** A small screen in the right pane (on the TV, where there is one) with the AI's cyan face. */
function laIAEnLaVentana(
  g: SVGGElement,
  v: Pick<VentanaDelEdificio, 'x' | 'y' | 'detalle'>,
): SVGGElement {
  const { ancho, alto } = VENTANA;
  const x = v.detalle === 'gato' ? v.x + 12 : v.x + ancho * 0.58;
  const y = v.y + alto * 0.5;
  const cara = el(g, 'g', { opacity: 0 });
  el(cara, 'rect', {
    x,
    y,
    width: 42,
    height: 30,
    rx: 4,
    fill: '#123a4a',
    stroke: FRIO,
    'stroke-width': 2.5,
  });
  for (const dx of [14, 28])
    el(cara, 'circle', { cx: x + dx, cy: y + 12, r: 2.6, fill: FRIO_CLARO });
  el(cara, 'path', {
    d: `M${x + 13} ${y + 21}h16`,
    stroke: FRIO_CLARO,
    'stroke-width': 2.4,
    'stroke-linecap': 'round',
  });
  return cara;
}

export function dibujarEdificio(padre: SVGGElement): Edificio {
  const raiz = el(padre, 'g');
  const { ancho, alto } = VENTANA;
  // The city first: the programmer's building stands in it.
  const ciudad = dibujarCiudad(raiz);
  const antenas: SVGCircleElement[] = [];
  // The programmer's building.
  const { paso, columnas, filas } = REJA_DEL_EDIFICIO;
  const fachada = {
    x: VENTANA_EN_EL_EDIFICIO.x - columnas * paso.x - 120,
    w: 2 * columnas * paso.x + ancho + 240,
  };
  const techo = VENTANA_EN_EL_EDIFICIO.y - filas * paso.y - 110;
  el(raiz, 'rect', {
    x: fachada.x,
    y: techo,
    width: fachada.w,
    height: 1340 - techo,
    fill: `url(#${P}-fachada)`,
    stroke: TINTA,
    'stroke-width': 6,
  });
  el(raiz, 'rect', {
    x: fachada.x - 20,
    y: techo - 26,
    width: fachada.w + 40,
    height: 30,
    fill: '#3a2b4f',
  });
  // Its door on the street, and worn bricks here and there: up close it is a wall, not a colour.
  el(raiz, 'rect', { x: 740, y: 1150, width: 120, height: 190, rx: 10, fill: '#120e22' });
  el(raiz, 'rect', { x: 700, y: 1126, width: 200, height: 22, rx: 6, fill: '#a25a74' });
  for (let k = 0; k < 130; k++) {
    const x = fachada.x + 30 + Math.round(azar(k + 4000) * (fachada.w - 100));
    const y = techo + 40 + Math.floor(azar(k + 4200) * 96) * 14;
    // None around his window: alone on screen, one of them read as a stray shape.
    if (Math.abs(x - 787) < 260 && Math.abs(y - 440) < 140) continue;
    el(raiz, 'rect', {
      x,
      y,
      width: 26,
      height: 10,
      rx: 2,
      fill: k % 3 ? '#3d3166' : '#191230',
      opacity: 0.6,
    });
  }
  // A water tank and an antenna on the roof.
  el(raiz, 'path', {
    d: `M${fachada.x + 160} ${techo - 26}l10 -70h90l10 70Z`,
    fill: '#3a2b4f',
    stroke: TINTA,
    'stroke-width': 4,
  });
  el(raiz, 'path', {
    d: `M${fachada.x + fachada.w - 220} ${techo - 26}l0 -220`,
    stroke: '#3a2b4f',
    'stroke-width': 8,
  });
  antenas.push(
    el(raiz, 'circle', {
      cx: fachada.x + fachada.w - 220,
      cy: techo - 246,
      r: 10,
      fill: '#ff5d6c',
    }),
  );
  // His own window as it looks from the city: cold, the AI's face in it. The room goes over it.
  const suya = { ...VENTANA_EN_EL_EDIFICIO, detalle: null };
  el(raiz, 'rect', {
    x: suya.x,
    y: suya.y,
    width: ancho,
    height: alto,
    fill: `url(#${P}-ventana-fria)`,
  });
  laIAEnLaVentana(raiz, suya).setAttribute('opacity', '1');
  el(raiz, 'path', {
    d: `M${suya.x + ancho / 2} ${suya.y}v${alto}M${suya.x} ${suya.y + alto * 0.42}h${ancho}`,
    stroke: '#120e22',
    'stroke-width': 5,
  });
  const ventanas: VentanaDibujada[] = [];
  const vecinas = el(raiz, 'g');
  for (const v of ventanasDelEdificio()) {
    const g = el(vecinas, 'g');
    const brillo = el(g, 'ellipse', {
      cx: v.x + ancho / 2,
      cy: v.y + alto / 2,
      rx: ancho * 0.95,
      ry: alto * 1.1,
      fill: `url(#${P}-luz-calida)`,
      opacity: v.encendida ? 0.7 : 0,
    });
    const vidrio = el(g, 'rect', {
      x: v.x,
      y: v.y,
      width: ancho,
      height: alto,
      rx: 4,
      fill: v.encendida ? `url(#${P}-ventana-calida)` : '#120e22',
      stroke: '#120e22',
      'stroke-width': 6,
    });
    if (v.encendida) ventanaConVida(g, v);
    const persona = v.encendida && v.detalle !== 'gato' ? alguienEnLaVentana(g, v) : null;
    const cara = v.encendida ? laIAEnLaVentana(g, v) : null;
    el(g, 'path', {
      d: `M${v.x + ancho / 2} ${v.y}v${alto}M${v.x} ${v.y + alto * 0.42}h${ancho}`,
      stroke: '#120e22',
      'stroke-width': 5,
    });
    el(g, 'rect', { x: v.x - 8, y: v.y + alto, width: ancho + 16, height: 10, fill: '#3a2b4f' });
    ventanas.push({ ...v, vidrio, brillo, persona, cara });
  }
  return { raiz, ventanas, vecinas, antenas, ciudad };
}

/** The programmer's window frame: it goes over the room, so the room is seen through it. */
export function dibujarMarco(padre: SVGGElement): { readonly frio: SVGElement } {
  const raiz = el(padre, 'g');
  const { x, y } = VENTANA_EN_EL_EDIFICIO;
  const { ancho, alto } = VENTANA;
  // The AI's light spilling out on the wall: the first window to go cold.
  const frio = el(raiz, 'path', {
    d: `M${x - 160} ${y - 120}h${ancho + 320}v${alto + 240}h${-ancho - 320}ZM${x} ${y}v${alto}h${ancho}v${-alto}Z`,
    fill: `url(#${P}-luz-fria)`,
    'fill-rule': 'evenodd',
    opacity: 0,
  });
  el(raiz, 'path', {
    d: `M${x - 12} ${y - 12}h${ancho + 24}v${alto + 24}h${-ancho - 24}ZM${x} ${y}v${alto}h${ancho}v${-alto}Z`,
    fill: '#120e22',
    'fill-rule': 'evenodd',
  });
  el(raiz, 'rect', { x: x - 20, y: y + alto + 6, width: ancho + 40, height: 12, fill: '#4a3b62' });
  // A glint on the glass: it is a window, not a hole.
  el(raiz, 'path', {
    d: `M${x + 14} ${y + alto - 10}L${x + 50} ${y + 8}M${x + 30} ${y + alto - 10}L${x + 60} ${y + 18}`,
    stroke: '#fff',
    'stroke-opacity': 0.05,
    'stroke-width': 2.5,
  });
  return { frio };
}

/* ── the planet ───────────────────────────────────────────────────────────────────────────────── */

export interface CiudadDibujada extends Ciudad {
  readonly punto: SVGCircleElement;
  readonly halo: SVGCircleElement;
}

export interface Planeta {
  readonly raiz: SVGGElement;
  readonly ciudades: readonly CiudadDibujada[];
  readonly grilla: readonly SVGPathElement[];
  readonly chispas: SVGGElement;
}

export function dibujarPlaneta(padre: SVGGElement): Planeta {
  const raiz = el(padre, 'g');
  const { x, y, r } = PLANETA;
  el(raiz, 'circle', { cx: x, cy: y, r: r * 1.08, fill: `url(#${P}-atmosfera)` });
  el(raiz, 'circle', { cx: x, cy: y, r, fill: `url(#${P}-tierra)` });
  const recorte = el(el(raiz, 'defs'), 'clipPath', { id: `${P}-tierra-recorte` });
  el(recorte, 'circle', { cx: x, cy: y, r });
  const superficie = el(raiz, 'g', { 'clip-path': `url(#${P}-tierra-recorte)` });
  // Continents: recognisable as land, not as a map.
  for (const [k, c] of [
    [1, { x: 660, y: 360, r: 130 }],
    [2, { x: 600, y: 610, r: 110 }],
    [3, { x: 900, y: 360, r: 150 }],
    [4, { x: 980, y: 600, r: 120 }],
    [5, { x: 790, y: 520, r: 70 }],
  ] as const) {
    el(superficie, 'path', {
      d: mancha(c.x, c.y, c.r, k * 3 + 1, 0.55),
      fill: '#3f8a6a',
      opacity: 0.9,
    });
  }
  for (let k = 0; k < 4; k++) {
    el(superficie, 'ellipse', {
      cx: 560 + azar(k + 20) * 220,
      cy: 300 + k * 90,
      rx: 80 + azar(k + 30) * 60,
      ry: 12,
      fill: '#fff',
      opacity: 0.18,
    });
  }
  el(superficie, 'circle', { cx: x, cy: y, r, fill: `url(#${P}-noche)` });
  // The cold grid: meridians and parallels, drawn in as the AI takes the planet.
  const grilla: SVGPathElement[] = [];
  for (let k = 1; k < 8; k++) {
    const rx = Math.abs(Math.cos((k / 8) * Math.PI)) * r;
    grilla.push(
      el(superficie, 'path', {
        d: `M${x} ${y - r}A${r2(rx)} ${r} 0 0 ${k < 4 ? 0 : 1} ${x} ${y + r}`,
        fill: 'none',
        stroke: FRIO,
        'stroke-opacity': 0.55,
        'stroke-width': 1.6,
        pathLength: 1,
        'stroke-dasharray': '1 1',
        'stroke-dashoffset': 1,
      }),
    );
  }
  for (let k = -3; k <= 3; k++) {
    const yy = y + (k / 4) * r;
    const half = Math.sqrt(r * r - (yy - y) * (yy - y));
    grilla.push(
      el(superficie, 'path', {
        d: `M${r2(x - half)} ${r2(yy)}Q${x} ${r2(yy + 26)} ${r2(x + half)} ${r2(yy)}`,
        fill: 'none',
        stroke: FRIO,
        'stroke-opacity': 0.5,
        'stroke-width': 1.6,
        pathLength: 1,
        'stroke-dasharray': '1 1',
        'stroke-dashoffset': 1,
      }),
    );
  }
  const luces = el(raiz, 'g');
  const ciudades = ciudadesDelPlaneta().map((c) => {
    const halo = el(luces, 'circle', {
      cx: r2(c.x),
      cy: r2(c.y),
      r: 6,
      fill: `url(#${P}-luz-calida)`,
    });
    const punto = el(luces, 'circle', { cx: r2(c.x), cy: r2(c.y), r: 2.2, fill: CALIDO_CLARO });
    return { ...c, punto, halo };
  });
  const chispas = el(raiz, 'g');
  return { raiz, ciudades, grilla, chispas };
}

/** The sky around the Earth, and the Zone.js nebula above it, where the lights go. */
export function dibujarEspacioDeLaTierra(padre: SVGGElement): SVGGElement {
  const raiz = el(padre, 'g');
  el(raiz, 'rect', {
    x: -3000,
    y: -2600,
    width: 7600,
    height: 4600,
    fill: `url(#${P}-espacio-de-la-tierra)`,
  });
  el(raiz, 'ellipse', { cx: 300, cy: -1150, rx: 1300, ry: 700, fill: `url(#${P}-nebulosa-zone)` });
  el(raiz, 'ellipse', { cx: 1100, cy: -700, rx: 700, ry: 400, fill: `url(#${P}-nebulosa-zone-t)` });
  for (let i = 0; i < 300; i++) {
    el(raiz, 'circle', {
      cx: r2(-1600 + azar(i + 3100) * 4800),
      cy: r2(-2200 + azar(i + 3500) * 3400),
      r: r2(0.7 + azar(i + 3900) * 1.6),
      fill: azar(i + 4300) > 0.82 ? '#ffe2b8' : '#d6dcf4',
      opacity: r2(0.3 + azar(i + 4700) * 0.6),
    });
  }
  return raiz;
}

/* ── the fleet ────────────────────────────────────────────────────────────────────────────────── */

export interface Arca {
  readonly raiz: SVGGElement;
  readonly ventanas: readonly SVGCircleElement[];
  readonly ropa: readonly SVGGElement[];
  readonly brazoDelNene: SVGGElement;
  readonly vapor: SVGPathElement;
  readonly puerta: SVGRectElement;
  readonly luzDelHangar: SVGEllipseElement;
}

/** The ark: three thousand units of hull, with what makes it a home. */
export function dibujarArca(padre: SVGGElement): Arca {
  const raiz = el(padre, 'g');
  const ventanas: SVGCircleElement[] = [];
  // Engines at the stern, to the right: they fly left, like the four will.
  for (const y of [400, 540]) {
    el(raiz, 'ellipse', { cx: 2420, cy: y, rx: 200, ry: 70, fill: `url(#${P}-motor)` });
  }
  // Solar wings above and below the hull: whatever floats with portholes is a ship, not a submarine.
  for (const [x, arriba] of [
    [40, true],
    [40, false],
    [1640, true],
    [1640, false],
  ] as const) {
    const y0 = arriba ? 300 : 640;
    const y1 = arriba ? 60 : 860;
    el(raiz, 'path', {
      d: `M${x + 90} ${y0}L${x + 90} ${y1}`,
      stroke: '#3a2d5c',
      'stroke-width': 14,
    });
    const panel = el(raiz, 'g');
    const top = Math.min(y0 - (arriba ? 210 : -20), y1);
    for (let k = 0; k < 2; k++) {
      el(panel, 'rect', {
        x: x + k * 110,
        y: arriba ? 70 : 660,
        width: 70,
        height: 190,
        rx: 6,
        fill: '#2c4f8a',
        stroke: TINTA,
        'stroke-width': 4,
      });
      for (let f = 1; f < 5; f++) {
        el(panel, 'path', {
          d: `M${x + k * 110} ${(arriba ? 70 : 660) + f * 38}h70`,
          stroke: '#7fb6ff',
          'stroke-opacity': 0.45,
          'stroke-width': 2,
        });
      }
      el(panel, 'path', {
        d: `M${x + k * 110 + 35} ${arriba ? 70 : 660}v190`,
        stroke: '#7fb6ff',
        'stroke-opacity': 0.45,
        'stroke-width': 2,
      });
    }
    void top;
  }
  // A dish on top, listening for a planet that answers.
  el(raiz, 'path', { d: 'M780 220L800 150', stroke: '#3a2d5c', 'stroke-width': 8 });
  el(raiz, 'path', {
    d: 'M748 150C760 96 852 90 870 128Z',
    fill: '#c9c2e0',
    stroke: TINTA,
    'stroke-width': 4,
  });
  // The hull: a long capsule, with plates.
  el(raiz, 'path', {
    d: 'M-700 470C-700 360-600 320-440 316L2160 300C2300 300 2360 380 2360 470C2360 560 2300 640 2160 640L-440 624C-600 620-700 580-700 470Z',
    fill: `url(#${P}-casco)`,
    stroke: TINTA,
    'stroke-width': 6,
  });
  el(raiz, 'path', {
    d: 'M-640 400C-400 330 1600 318 2300 360',
    fill: 'none',
    stroke: '#c9b6ff',
    'stroke-opacity': 0.45,
    'stroke-width': 6,
    'stroke-linecap': 'round',
  });
  for (let k = 0; k < 18; k++) {
    const x = -520 + k * 160;
    el(raiz, 'path', {
      d: `M${x} 322L${x} 622`,
      stroke: TINTA,
      'stroke-opacity': 0.25,
      'stroke-width': 3,
    });
  }
  // Modules on the deck: homes, a greenhouse, an antenna.
  const modulos = [
    { x: -340, w: 260, h: 120 },
    { x: 120, w: 340, h: 150 },
    { x: 700, w: 220, h: 100 },
    { x: 1500, w: 300, h: 130 },
    { x: 1900, w: 200, h: 90 },
  ];
  for (const m of modulos) {
    el(raiz, 'path', {
      d: `M${m.x} 320L${m.x + 14} ${320 - m.h}C${m.x + 20} ${310 - m.h} ${m.x + m.w - 20} ${310 - m.h} ${m.x + m.w - 14} ${320 - m.h}L${m.x + m.w} 320Z`,
      fill: `url(#${P}-modulo)`,
      stroke: TINTA,
      'stroke-width': 5,
    });
    for (let c = 0; c < Math.floor(m.w / 60); c++) {
      ventanas.push(
        el(raiz, 'circle', {
          cx: m.x + 40 + c * 60,
          cy: 320 - m.h / 2,
          r: 13,
          fill: CALIDO,
          stroke: TINTA,
          'stroke-width': 3,
        }),
      );
    }
  }
  // A habitat ring around the hull, seen edge on: it turns, and that is the gravity at home.
  el(raiz, 'ellipse', {
    cx: 1420,
    cy: 470,
    rx: 46,
    ry: 250,
    fill: 'none',
    stroke: '#6a5a8c',
    'stroke-width': 34,
  });
  el(raiz, 'ellipse', {
    cx: 1420,
    cy: 470,
    rx: 46,
    ry: 250,
    fill: 'none',
    stroke: TINTA,
    'stroke-width': 4,
  });
  for (let k = 0; k < 7; k++) {
    el(raiz, 'circle', {
      cx: 1452 - Math.abs(3 - k) * 8,
      cy: 260 + k * 70,
      r: 6,
      fill: CALIDO_CLARO,
    });
  }
  // Navigation lights at the tips: red to port, green to starboard.
  el(raiz, 'circle', { cx: -700, cy: 470, r: 9, fill: '#ff5d6c' });
  el(raiz, 'circle', { cx: 2360, cy: 470, r: 9, fill: '#7fe0a0' });
  // The greenhouse: a dome with a tree, the only green for light years.
  el(raiz, 'path', {
    d: 'M1040 320A150 150 0 0 1 1340 320Z',
    fill: `url(#${P}-cupula)`,
    stroke: TINTA,
    'stroke-width': 5,
  });
  el(raiz, 'path', { d: 'M1190 320L1190 250', stroke: '#6b3a2a', 'stroke-width': 12 });
  el(raiz, 'circle', { cx: 1190, cy: 236, r: 46, fill: '#4f9a6a' });
  el(raiz, 'circle', { cx: 1170, cy: 222, r: 22, fill: '#6fbf86' });
  // The washing line between two homes: clothes drying in space.
  const ropa: SVGGElement[] = [];
  el(raiz, 'path', {
    d: 'M-80 230Q20 270 120 200',
    fill: 'none',
    stroke: '#d6dcf4',
    'stroke-opacity': 0.6,
    'stroke-width': 3,
  });
  for (let k = 0; k < 6; k++) {
    const t = (k + 0.6) / 6.6;
    const px = -80 + t * 200;
    const py = 230 + Math.sin(t * Math.PI) * 30 - t * 30;
    const g = el(raiz, 'g', { transform: `translate(${r2(px)} ${r2(py)})` });
    const ropaG = el(g, 'g');
    const colores = ['#ff8ac9', '#7fd6bd', '#ffc65c', '#c9b6ea', '#ff7a9c', '#8fb3ff'];
    el(ropaG, 'path', {
      d: k % 2 ? 'M-9 0h18l-2 22h-14Z' : 'M-12 0h24v8l-4 -2v18h-16v-18l-4 2Z',
      fill: colores[k],
      stroke: TINTA,
      'stroke-width': 2,
    });
    ropa.push(ropaG);
  }
  // Rows of round windows: dark until the lights arrive.
  for (let fila = 0; fila < 3; fila++) {
    for (let k = 0; k < 36; k++) {
      const x = -560 + k * 80 + (fila % 2) * 40;
      if (x > 2200) continue;
      if (azar(k * 3 + fila * 97) < 0.12) continue;
      ventanas.push(
        el(raiz, 'circle', {
          cx: x,
          cy: 400 + fila * 74,
          r: 15,
          fill: CALIDO,
          stroke: TINTA,
          'stroke-width': 3,
        }),
      );
    }
  }
  // The kid at a porthole, waving at whoever passes.
  const ojo = el(raiz, 'g', { transform: 'translate(520 474)' });
  el(ojo, 'circle', { r: 40, fill: `url(#${P}-ventana-calida)` });
  const brazoDelNene = dibujarNene(ojo).hombro;
  el(ojo, 'circle', { r: 40, fill: 'none', stroke: TINTA, 'stroke-width': 5 });
  // The programmer, in a window of the ark: the same hoodie, the same mug, steaming again.
  const casa = el(raiz, 'g', { transform: 'translate(1160 430) scale(1.35)' });
  el(casa, 'rect', {
    x: -70,
    y: -44,
    width: 140,
    height: 88,
    rx: 14,
    fill: `url(#${P}-ventana-calida)`,
    stroke: TINTA,
    'stroke-width': 5,
  });
  el(casa, 'rect', { x: -60, y: 18, width: 120, height: 8, fill: '#6b3a2a' });
  el(casa, 'path', { d: 'M-40 44C-40 4-10 -4 -4 -4C4 -4 14 8 14 44Z', fill: '#5a4a8a' });
  el(casa, 'circle', { cx: -10, cy: -18, r: 16, fill: '#24172b' });
  el(casa, 'path', {
    d: 'M-12 -34q4 -12 12 -10',
    fill: 'none',
    stroke: '#24172b',
    'stroke-width': 4,
  });
  el(casa, 'path', {
    d: 'M-24 2C-30 10-30 20-20 22',
    fill: 'none',
    stroke: '#eb9b3c',
    'stroke-width': 4,
  });
  el(casa, 'rect', {
    x: 18,
    y: 6,
    width: 30,
    height: 12,
    fill: '#ff8a5c',
    stroke: TINTA,
    'stroke-width': 2,
  });
  const vapor = el(casa, 'path', {
    fill: 'none',
    stroke: '#fff',
    'stroke-opacity': 0.7,
    'stroke-width': 3,
    'stroke-linecap': 'round',
  });
  // The hangar at the prow: its door rises and the four come out.
  const luzDelHangar = el(raiz, 'ellipse', {
    cx: HANGAR.x - 30,
    cy: HANGAR.y,
    rx: 80,
    ry: 70,
    fill: `url(#${P}-luz-calida)`,
    opacity: 0,
  });
  el(raiz, 'rect', {
    x: HANGAR.x - 4,
    y: HANGAR.y - 46,
    width: 36,
    height: 92,
    rx: 10,
    fill: '#ffd27a',
  });
  const puerta = el(raiz, 'rect', {
    x: HANGAR.x - 8,
    y: HANGAR.y - 50,
    width: 44,
    height: 100,
    rx: 10,
    fill: '#3a2d5c',
    stroke: TINTA,
    'stroke-width': 4,
  });
  return { raiz, ventanas, ropa, brazoDelNene, vapor, puerta, luzDelHangar };
}

/** Smaller ships of the fleet, further back: lights and hulls, each at its own distance. */
/** What `dibujarNene` hands back: the shoulder the lore turns, the arm a scene animates by CSS. */
export interface Nene {
  /** At the shoulder, `translate(10 18)`: the lore rewrites this transform to wave. */
  readonly hombro: SVGGElement;
  /** Inside the shoulder, untransformed, so a CSS `rotate` turns it about the shoulder. */
  readonly brazo: SVGGElement;
}

const PIEL = '#f1b88f';
const PELO = '#6b3a2a';
const REMERA = '#ff7a9c';

/**
 * The kid at the ark's porthole, in the porthole's own frame (a window of radius 40 at the origin):
 * the lore's ark, the epilogue's lit porthole and the kid's portrait in the dialog all draw this one,
 * so the kid looks the same in all three. The epilogue's camera goes in ×2.4 on this window, so it
 * needs a face. The window's glass and rim are the caller's: they go under and over it.
 */
export function dibujarNene(padre: SVGElement): Nene {
  const nene = el(padre, 'g', { class: 'lore-nene' });
  const linea = { stroke: TINTA, 'stroke-width': 2.2, 'stroke-linejoin': 'round' };
  // Shoulders down to the window's edge (radius 37, under the rim), so no clip path is needed.
  el(nene, 'rect', { x: -8.5, y: 6, width: 7, height: 10, fill: PIEL });
  el(nene, 'path', {
    d: 'M-30 21.7C-27 15-17 13-5 13C7 13 17 15 22 22L25 27.3A37 37 0 0 1-30 21.7Z',
    fill: REMERA,
    ...linea,
  });
  el(nene, 'path', {
    d: 'M-9 13.4Q-5 18-1 13.4',
    fill: 'none',
    stroke: TINTA,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
  });

  const cabeza = el(nene, 'g', { transform: 'translate(-5 -3)' });
  for (const x of [-12.3, 12.3]) el(cabeza, 'circle', { cx: x, cy: 2, r: 3, fill: PIEL, ...linea });
  el(cabeza, 'circle', { r: 12.5, fill: PIEL, ...linea });
  el(cabeza, 'path', {
    d: 'M-12.6-5C-13.5-13.5-7-16 0-15.5C7-16 13.4-13 12.4-5C9.5-9.5 4-10.5-1-9.5C-6-10.5-10.5-9-12.6-5Z',
    fill: PELO,
    ...linea,
  });
  el(cabeza, 'path', {
    d: 'M-1-15.5C0-21 5.5-22 8-18.5',
    fill: 'none',
    stroke: PELO,
    'stroke-width': 3,
    'stroke-linecap': 'round',
  });
  for (const x of [-4.2, 4.2]) {
    el(cabeza, 'ellipse', { cx: x, cy: 2, rx: 1.8, ry: 2.5, fill: TINTA });
    el(cabeza, 'circle', { cx: x + 0.6, cy: 1, r: 0.75, fill: '#fff' });
    el(cabeza, 'circle', { cx: x * 1.86, cy: 6.5, r: 2.3, fill: '#ff8a9a', opacity: 0.7 });
  }
  el(cabeza, 'path', {
    d: 'M-2.6 7.6Q0 10 2.6 7.6',
    fill: 'none',
    stroke: TINTA,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
  });

  // The arm points up from the shoulder; its bounding box starts at the shoulder (0, 0) and only
  // goes up and right, so `transform-origin: 0% 100%` on a fill box is the shoulder.
  const hombro = el(nene, 'g', { transform: 'translate(10 18)' });
  const brazo = el(hombro, 'g');
  const tramo = { fill: 'none', 'stroke-linecap': 'round' } as const;
  el(brazo, 'path', { d: 'M0 0L9 -20', stroke: TINTA, 'stroke-width': 10.4, ...tramo });
  el(brazo, 'path', { d: 'M2.5 -5L9 -20', stroke: PIEL, 'stroke-width': 6, ...tramo });
  el(brazo, 'path', { d: 'M0 0L2.5 -5', stroke: REMERA, 'stroke-width': 8, ...tramo });
  el(brazo, 'circle', { cx: 10, cy: -23, r: 4.6, fill: PIEL, ...linea });

  // A glint on the glass, over the kid: it reads as a window and not as a sticker.
  el(nene, 'path', {
    d: 'M-27-16A31 31 0 0 1-14-28',
    fill: 'none',
    stroke: '#fff',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
    opacity: 0.5,
  });
  return { hombro, brazo };
}

export function dibujarFlotaDeAtras(
  padre: SVGGElement,
): readonly { g: SVGGElement; x: number; y: number }[] {
  return Array.from({ length: 11 }, (_, k) => {
    const x = -900 + k * 360 + azar(k + 1500) * 160;
    const y = k % 2 ? 130 + azar(k + 1510) * 60 : 760 + azar(k + 1520) * 80;
    const largo = 90 + azar(k + 1530) * 110;
    const g = el(padre, 'g', { transform: `translate(${r2(x)} ${r2(y)})` });
    el(g, 'rect', {
      x: -largo / 2,
      y: -largo * 0.12,
      width: largo,
      height: largo * 0.24,
      rx: largo * 0.12,
      fill: `url(#${P}-casco)`,
      opacity: 0.8,
    });
    for (let w = 0; w < largo / 22; w++) {
      el(g, 'circle', {
        cx: -largo / 2 + 14 + w * 20,
        cy: 0,
        r: 3,
        fill: CALIDO_CLARO,
        opacity: 0.85,
      });
    }
    el(g, 'ellipse', { cx: largo / 2 + 8, cy: 0, rx: 16, ry: 8, fill: `url(#${P}-motor)` });
    return { g, x, y };
  });
}

/* ── the route ────────────────────────────────────────────────────────────────────────────────── */

export interface PlanetaDePaso {
  readonly g: SVGGElement;
  readonly x: number;
  readonly y: number;
  readonly marca: Marca;
}

export function dibujarPlanetasDePaso(padre: SVGGElement): readonly PlanetaDePaso[] {
  return PLANETAS_DE_PASO.map((p) => {
    const g = el(padre, 'g');
    el(g, 'circle', {
      cx: p.x,
      cy: p.y,
      r: p.r,
      fill: `url(#${P}-${p.tipo})`,
      stroke: TINTA,
      'stroke-width': 4,
    });
    if (p.tipo === 'lava') {
      for (let k = 0; k < 4; k++) {
        el(g, 'path', {
          d: `M${p.x - 60 + k * 30} ${p.y - 40 + k * 22}q20 10 40 -4`,
          stroke: '#ffd08a',
          'stroke-width': 5,
          fill: 'none',
          'stroke-linecap': 'round',
        });
      }
    } else {
      el(g, 'path', {
        d: `M${p.x - p.r * 0.9} ${p.y - 10}Q${p.x} ${p.y + 20} ${p.x + p.r * 0.9} ${p.y - 16}`,
        stroke: '#fff',
        'stroke-width': 4,
        fill: 'none',
        opacity: 0.6,
      });
    }
    return { g, x: p.x, y: p.y, marca: dibujarMarca(g, p.x, p.y, p.r * 0.86) };
  });
}

export function dibujarPlanetaMuerto(padre: SVGGElement): {
  readonly g: SVGGElement;
  readonly marca: Marca;
} {
  const { x, y, r } = PLANETA_MUERTO;
  const g = el(padre, 'g');
  el(g, 'circle', { cx: x, cy: y, r, fill: `url(#${P}-muerto)`, stroke: TINTA, 'stroke-width': 6 });
  // Craters and cracks: nothing lives here, not even weather.
  for (let k = 0; k < 9; k++) {
    const a = azar(k + 1700) * Math.PI * 2;
    const d = azar(k + 1720) * r * 0.75;
    const cr = 16 + azar(k + 1740) * 46;
    el(g, 'circle', {
      cx: r2(x + Math.cos(a) * d),
      cy: r2(y + Math.sin(a) * d),
      r: r2(cr),
      fill: '#4a3d44',
      opacity: 0.45,
    });
    el(g, 'path', {
      d: `M${r2(x + Math.cos(a) * d - cr * 0.7)} ${r2(y + Math.sin(a) * d - cr * 0.2)}A${r2(cr)} ${r2(cr)} 0 0 1 ${r2(x + Math.cos(a) * d + cr * 0.7)} ${r2(y + Math.sin(a) * d - cr * 0.2)}`,
      fill: 'none',
      stroke: '#c9b8a8',
      'stroke-opacity': 0.35,
      'stroke-width': 3,
    });
  }
  el(g, 'path', {
    d: `M${x + r * 0.2} ${y - r * 0.8}l-30 90 40 50 -50 120 30 60`,
    fill: 'none',
    stroke: '#2f2630',
    'stroke-width': 5,
    'stroke-linejoin': 'round',
  });
  // A dead tree on the horizon: someone hoped here, once.
  el(g, 'path', {
    d: `M${x + r * 0.52} ${y - r * 0.82}l6 -52m-3 26l-18 -14m20 -2l16 -18`,
    stroke: '#2f2630',
    'stroke-width': 6,
    'stroke-linecap': 'round',
    fill: 'none',
  });
  return { g, marca: dibujarMarca(g, x + r * 0.46, y - r * 0.1, r * 0.45) };
}

/* ── the four ships ───────────────────────────────────────────────────────────────────────────── */

export function dibujarNaves(padre: SVGGElement, defs: SVGDefsElement): readonly NaveDibujada[] {
  // The explorer goes on top: she passes the others on the way home.
  const naves = [0, 1, 2, 3].map((i) => dibujarNave(el(padre, 'g'), i, defs, P));
  for (const n of naves) n.pose.removeAttribute('style');
  return naves;
}

/* ── the space outside, where the prologue opens ──────────────────────────────────────────────── */

export interface Afuera {
  readonly cielo: SVGGElement;
  readonly casa: SVGGElement;
  readonly piedras: readonly { g: SVGGElement; x: number; y: number }[];
  readonly siluetas: readonly { g: SVGGElement; x: number; y: number }[];
}

export function dibujarCieloDeAfuera(padre: SVGGElement, defs: SVGDefsElement): SVGGElement {
  const cielo = el(padre, 'g');
  el(cielo, 'rect', { ...TODO, fill: `url(#${P}-cielo-afuera)` });
  for (const { tinte, ...n } of NEBULOSAS_DE_AFUERA) {
    el(cielo, 'ellipse', { ...n, fill: `url(#${P}-nebulosa-${tinte})` });
  }
  for (const { grupo, ...e } of estrellasDeAfuera()) {
    el(cielo, 'circle', { ...e, opacity: r2(e.opacity * (0.62 + 0.38 * Math.sin(grupo * 2.1))) });
  }
  for (const d of estrellasCercanas()) el(cielo, 'path', { d, fill: '#f4f0ff', opacity: 0.85 });
  void defs;
  return cielo;
}

export function dibujarCasaYPiedras(
  padre: SVGGElement,
  frente: SVGGElement,
  defs: SVGDefsElement,
): Omit<Afuera, 'cielo'> {
  const casa = el(padre, 'g', {
    transform: `translate(${CASA_EN_EL_CIELO.x} ${CASA_EN_EL_CIELO.y})`,
  });
  dibujarFlotaLejana(casa, defs, P);
  const piedras = piedrasDeAfuera().map(({ x, y, r, k }) => {
    const g = el(padre, 'g', { transform: `translate(${r2(x)} ${r2(y)})` });
    el(g, 'path', {
      d: mancha(0, 0, r, k + 7),
      fill: `url(#${P}-roca)`,
      stroke: TINTA,
      'stroke-width': 1.5,
    });
    el(g, 'path', {
      d: mancha(r * 0.2, -r * 0.25, r * 0.45, k + 19, 0.4),
      fill: '#8a7ab0',
      opacity: 0.35,
    });
    return { g, x, y };
  });
  const siluetas = SILUETAS_DE_AFUERA.map((p) => {
    const g = el(frente, 'g', { transform: `translate(${p.x} ${p.y})` });
    el(g, 'path', { d: mancha(0, 0, p.r, p.s, 0.3), fill: '#0b0817' });
    el(g, 'path', {
      d: mancha(0, 0, p.r, p.s, 0.3),
      fill: 'none',
      stroke: '#8a5ad0',
      'stroke-opacity': 0.4,
      'stroke-width': 5,
      'stroke-dasharray': `${p.r * 1.2} ${p.r * 9}`,
    });
    return { g, x: p.x, y: p.y };
  });
  return { casa, piedras, siluetas };
}

/** The streaks of the whip pan: warm lines along the camera's motion. */
export function dibujarEstelas(padre: SVGGElement): readonly SVGLineElement[] {
  return Array.from({ length: 46 }, (_, k) =>
    el(padre, 'line', {
      stroke: k % 3 ? CALIDO_CLARO : '#e6ecff',
      'stroke-width': r2(1.5 + azar(k + 2100) * 3),
      'stroke-linecap': 'round',
      opacity: 0,
    }),
  );
}

export function crearDibujo(svg: SVGSVGElement): {
  readonly defs: SVGDefsElement;
} {
  const defs = el(svg, 'defs');
  gradientes(defs);
  return { defs };
}

export type { NaveDibujada, Punto };
