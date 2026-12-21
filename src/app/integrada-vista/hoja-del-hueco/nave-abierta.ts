import { dibujarPieza, loQueLleva } from '../../components-draw/tripulacion/hangar';
import {
  PALETAS,
  SILUETA_DE_NAVE,
  TINTA,
  dibujarNave,
  gradientesDeNaves,
} from '../../components-draw/tripulacion/nave-del-prologo';
import { sinMovimiento } from '../../libs/muelle';
import { el, type Atributos } from '../../libs/svg';
import {
  META_DEL_MOTOR,
  agujaDelMotor,
  codigoDelCano,
  loQueSale,
  type Corrida,
} from '../ayuda-del-hueco';
import type { HuecoDelPrologo, Operador } from '../operadores-del-prologo';
import { DIBUJO, OPERADORES, dibujarValor, letra, linea, tinte } from './operadores-dibujados';
import { llevar, type Plano } from './plano';

/**
 * The ship opened up: the camera gets close, a door in the hull slides away, and the pipe, the
 * engine and the operators are things inside it. It replaced a sheet of paper over the scene, with
 * the code on it, that said the goal four times and still had to be read to picture an engine.
 *
 * Imperative like the rest of the prologue: it draws nodes and moves them. Who is in the pipe and
 * whether it works is decided outside (`HojaDelHuecoComponent`); this shows it.
 */
export interface NaveAbierta {
  /**
   * The camera comes in from where the ship is flying in the story, and the door opens. Resolves to
   * `false` if somebody put an operator in, or left, before it got there.
   */
  entrar(desde: SVGGraphicsElement | null): Promise<boolean>;
  /** Back to its place in the story, with the door shut. */
  salir(hacia: SVGGraphicsElement | null): void;
  /** Already in, with no camera: the screen changed shape halfway. */
  quedarse(): void;
  /**
   * Puts an operator in the pipe and runs the code once. Resolves to `false` if another one was
   * put in before it finished: that run has nothing to say any more.
   */
  correr(operador: Operador, corrida: Corrida): Promise<boolean>;
  soltar(): void;
}

/** How long each part takes, in ms. `hoja-del-hueco.component.css` has the matching transitions. */
/** The camera's way in, and until the door is open too. The way out is shorter than the story's wait. */
const VUELO_MS = 1150;
export const SALIDA_VUELO_MS = 900;
const ENTRADA_MS = 1400;
const ENCHUFE_MS = 380;
const IDA_MS = 850;
const ENGRANAJES_MS = 420;
const CAIDA_MS = 360;
/** Between one value and the next: both are in the pipe at the same time. */
const ENTRE_VALORES_MS = 560;
/** Between one value and the next once the run is over and the pipe just keeps flowing. */
const FLUJO_MS = 900;

/** The stripe, the bell of the nozzle and the shade of the belly, in the ship's own units. */
const FRANJA = 'M-56 -4C-20 -9 24 -9 64 -1L65 5C24 -2-20 -1-57 4Z';
const PANZA = 'M66 4C60 24 18 30 -22 28C-46 28-58 18-58 0C-50 14-30 18-6 18C26 18 52 14 66 4Z';
const TOBERA = 'M-57 -11C-62 -12-67 -15-70 -18L-70 18C-67 15-62 12-57 11Z';
const ANILLOS = 'M-61 -11.6C-60 -4-60 4-61 11.6M-65.5 -14C-64.4 -5-64.4 5-65.5 14';
const FUEGO = 'M-64 -12C-90 -16-120 -6-140 0C-120 6-90 16-64 12Z';
const FUEGO_CENTRO = 'M-64 -7C-80 -8-96 -3-108 0C-96 3-80 8-64 7Z';
/** The decal each ship leaves the factory with: a star, a heart and an ice cream. */
const CALCOS = [
  'M0 -7L2 -2 7 -2 3 1 4.6 6.4 0 3.4-4.6 6.4-3 1-7 -2-2 -2Z',
  'M0 5C-9 -1-9 -8-3.4 -8C-1 -8 0 -6 0 -5C0 -6 1 -8 3.4 -8C9 -8 9 -1 0 5Z',
  'M-5 -1L5 -1 0 10Z',
];

const ANGULO_CERO = -210;
const anguloDe = (lectura: number): number => ANGULO_CERO + (lectura / 24) * 240;

type Parada = readonly [offset: number, color: string, opacidad?: number];
function degradado(
  defs: Element,
  id: string,
  paradas: readonly Parada[],
  a: Atributos = { x1: 0, y1: 0, x2: 0, y2: 1 },
  tipo: 'linearGradient' | 'radialGradient' = 'linearGradient',
): void {
  const g = el(defs, tipo, { id: `na-${id}`, ...a });
  for (const [offset, color, opacidad] of paradas)
    el(g, 'stop', { offset, 'stop-color': color, 'stop-opacity': opacidad ?? 1 });
}

const PASOS_DEL_VUELO = 32;

/**
 * The camera's way from one framing to another, as key frames. The scale grows by the same factor
 * every instant (a straight line between two scales is slow for a long while and then all at once).
 * The way across does not follow it: a pure zoom keeps one point still, and with the story's ship
 * low on the screen that point was low too, so the ship grew big at the bottom and only reached the
 * middle at the end. Here the point that ends in the middle of the close shot gets there early on
 * the way in, while the ship is still small, and leaves late on the way out.
 */
export function fotosDelVuelo(
  desde: DOMMatrixReadOnly,
  destino: DOMMatrixReadOnly,
  medio: { readonly x: number; readonly y: number },
  pasos = PASOS_DEL_VUELO,
): DOMMatrix[] {
  const entra = Math.abs(destino.a) >= Math.abs(desde.a);
  const cerca = entra ? destino : desde;
  const ancla = cerca.inverse().transformPoint(medio);
  const p0 = desde.transformPoint(ancla);
  const p1 = destino.transformPoint(ancla);
  const ritmo = (u: number): number => (entra ? 1 - Math.pow(1 - u, 2.6) : Math.pow(u, 2.6));
  const escala = (a: number, b: number, u: number): number =>
    a > 0 && b > 0 ? a * Math.pow(b / a, u) : a + (b - a) * u;
  return Array.from({ length: pasos + 1 }, (_, i) => {
    const u = i / pasos;
    const [sx, sy] = [escala(desde.a, destino.a, u), escala(desde.d, destino.d, u)];
    const g = ritmo(u);
    const [px, py] = [p0.x + (p1.x - p0.x) * g, p0.y + (p1.y - p0.y) * g];
    return new DOMMatrix([sx, 0, 0, sy, px - sx * ancla.x, py - sy * ancla.y]);
  });
}

export function abrirNave(
  svg: SVGSVGElement,
  hueco: HuecoDelPrologo,
  P: Plano,
  inicial: Operador,
  alElegir: (operador: Operador) => void,
): NaveAbierta {
  const quieto = sinMovimiento();
  const pal = PALETAS[hueco.nave];
  const equipo = loQueLleva(hueco.nave);
  const { y, escala: e } = P;
  /** Where the couplings are, at each side of the gap. */
  const radio = 62 * e;
  const acople = [P.hueco - radio, P.hueco + radio] as const;
  const tobera = P.ox - (66 + P.largo) * P.s;

  svg.replaceChildren();
  svg.setAttribute('viewBox', P.vista.join(' '));
  svg.setAttribute('preserveAspectRatio', P.arriba ? 'xMidYMin meet' : 'xMidYMid meet');
  const defs = el(svg, 'defs');
  definirColores();

  const escolta = el(svg, 'g', { class: 'na-escolta' });
  const acompañan = [0, 1, 2].filter((i) => i !== hueco.nave);
  P.escolta.forEach(([ex, ey, s], k) => {
    const g = el(escolta, 'g', { transform: `translate(${ex} ${ey}) scale(${s})` });
    dibujarNave(el(g, 'g', { class: 'na-flota' }), acompañan[k], defs, 'na');
  });

  const camara = el(svg, 'g', { class: 'na-camara' });
  const nave = el(camara, 'g', { class: 'na-nave' });
  const { llama, humo } = dibujarFuego();
  dibujarCasco();
  dibujarInterior();
  const piloto = P.cabina ? dibujarCabina() : null;

  dibujarCano();
  /** What travels goes over the back of the pipe, and under its shine, the engine and the piece. */
  const capa = el(nave, 'g');
  const { motor, aguja } = dibujarMotor();
  dibujarFuente();
  linea(
    nave,
    `M${P.motor + 62 * e} ${y - 14 * e}H${acople[0] - 12}M${acople[1] + 12} ${y - 14 * e}H${P.fuente - 44 * e}`,
    '#fff',
    4,
    { 'stroke-opacity': 0.28 },
  );
  const panel = hueco.nave === 1 ? dibujarPanel() : null;
  const enCodigo = dibujarCodigo();
  for (const x of acople) dibujarAcople(x);
  const piezas = dibujarPiezas();
  dibujarPuerta();

  /* ── the drawing ─────────────────────────────────────────────────────────────────────────── */

  function definirColores(): void {
    gradientesDeNaves(defs, 'na');
    const alto = [P.oy - 32 * P.s, P.oy + 30 * P.s] as const;
    const enNave = (x1: number, y1: number, x2: number, y2: number): Atributos => ({
      gradientUnits: 'userSpaceOnUse',
      x1,
      y1,
      x2,
      y2,
    });
    const metal = (id: string, claro: string, medio: string, oscuro: string) =>
      degradado(defs, id, [
        [0, claro],
        [0.5, medio],
        [1, oscuro],
      ]);
    degradado(
      defs,
      'casco',
      [
        [0, pal.claro],
        [0.5, pal.medio],
        [1, pal.oscuro],
      ],
      enNave(0, alto[0], 0, alto[1]),
    );
    metal('aleta-arriba', pal.claro, pal.claro, pal.medio);
    metal('aleta-abajo', pal.oscuro, pal.oscuro, '#3a2a48');
    degradado(
      defs,
      'interior',
      [
        [0, '#4a3147'],
        [0.45, '#35233b'],
        [1, '#22162c'],
      ],
      enNave(0, alto[0] + 30, 0, alto[1]),
    );
    metal('laton', '#f7d890', '#c8934a', '#6f4630');
    metal('laton-osc', '#c99a5b', '#8d5e3c', '#4d3030');
    metal('hierro', '#a99bb0', '#6d5c78', '#34273f');
    metal('azul', '#8fb8e8', '#4a78b5', '#274472');
    metal('verde', '#8ad1b2', '#3f8f71', '#22553f');
    metal('rosa', '#eeb3e2', '#b568aa', '#74396f');
    degradado(
      defs,
      'lampara',
      [
        [0, '#ffd9a0', 0.36],
        [0.55, '#ffc27a', 0.1],
        [1, '#ffc27a', 0],
      ],
      { cx: 0.5, cy: 0.1, r: 0.75 },
      'radialGradient',
    );
    degradado(
      defs,
      'energia',
      [
        [0, '#fff6d8'],
        [0.55, '#ffcf73'],
        [1, '#f59a2e'],
      ],
      { cx: 0.4, cy: 0.32, r: 0.75 },
      'radialGradient',
    );
    degradado(
      defs,
      'fuego',
      [
        [0, '#ff8a2c', 0],
        [0.5, '#ff9a3c', 0.9],
        [1, '#ffe7a8'],
      ],
      enNave(P.ox - (140 + P.largo) * P.s, 0, tobera, 0),
    );
    el(el(defs, 'clipPath', { id: 'na-corte' }), 'path', { d: P.abertura });
  }

  function dibujarFuego(): { llama: SVGGElement; humo: SVGGElement } {
    el(nave, 'ellipse', {
      cx: tobera - 40,
      cy: P.oy,
      rx: 46 * P.s,
      ry: 24 * P.s,
      fill: 'url(#na-halo-llama)',
    });
    const g = el(nave, 'g', { class: 'na-llama' });
    const temblor = el(g, 'g', { class: 'na-titila' });
    for (const n of [g, temblor]) n.style.transformOrigin = `${tobera}px ${P.oy}px`;
    // A trail from the workshop brings its own drawing, around the nozzle of the small ship.
    if (equipo.estela) {
      const en = `translate(${P.ox - P.largo * P.s} ${P.oy}) scale(${P.s})`;
      dibujarPieza(el(temblor, 'g', { transform: en }), equipo.estela, defs, `na-${hueco.nave}`);
    } else {
      el(temblor, 'path', { d: llevar(FUEGO, P), fill: tinte('fuego') });
      el(temblor, 'path', { d: llevar(FUEGO_CENTRO, P), fill: '#fff6dc' });
    }
    const h = el(nave, 'g', { class: 'na-humo', transform: `translate(${tobera} ${P.oy})` });
    for (const [cx, cy, r] of [
      [-30, -8, 18],
      [-66, 6, 24],
      [-104, -14, 17],
    ])
      el(h, 'circle', { cx, cy, r, fill: '#8f8399', 'fill-opacity': 0.5 });
    return { llama: g, humo: h };
  }

  function dibujarCasco(): void {
    const chapa = (d: string, fill: string, opacidad = 0.45) =>
      el(nave, 'path', {
        d: llevar(d, P),
        fill,
        stroke: TINTA,
        'stroke-opacity': opacidad,
        'stroke-width': 2,
      });
    chapa(SILUETA_DE_NAVE.aletaDeAbajo, tinte('aleta-abajo'));
    chapa(TOBERA, tinte('hierro'));
    linea(nave, llevar(ANILLOS, P), TINTA, 3, { 'stroke-opacity': 0.4 });
    linea(nave, llevar('M-69.4 -17.4V17.4', P), '#f2a25c', 4, { 'stroke-opacity': 0.75 });
    chapa(SILUETA_DE_NAVE.casco, tinte('casco'), 0.6);
    el(nave, 'path', { d: llevar(PANZA, P), fill: 'rgba(25,8,40,.2)' });
    el(nave, 'path', { d: llevar(FRANJA, P), fill: pal.acento, 'fill-opacity': 0.9 });
    linea(nave, llevar('M40 -23C22 -29-10 -30-38 -26', P), '#fff', 5, { 'stroke-opacity': 0.5 });
    chapa(SILUETA_DE_NAVE.aletaDeArriba, tinte('aleta-arriba'));
  }

  function dibujarInterior(): void {
    const [vx, , ancho, alto] = P.vista;
    const derecha = vx + ancho + 200;
    el(nave, 'path', { d: P.abertura, fill: tinte('interior') });
    const g = el(nave, 'g', { 'clip-path': 'url(#na-corte)' });
    // The ribs of the hull, seen from the inside.
    const costilla = (x: number) =>
      `M${x} 60C${x - 26} ${P.oy - 90} ${x - 26} ${P.oy + 90} ${x} ${P.oy + 30 * P.s}`;
    for (let x = 250; x < derecha; x += P.costillas) {
      linea(g, costilla(x), '#1b1122', 12, { 'stroke-opacity': 0.35 });
      linea(g, costilla(x + 7), '#b98f9d', 1.6, { 'stroke-opacity': 0.22 });
    }
    el(g, 'ellipse', {
      cx: P.hueco,
      cy: y,
      rx: ancho * 0.36,
      ry: alto * 0.34,
      fill: tinte('lampara'),
    });
    const tabla = P.estante[0][1] + 50 * P.enEstante;
    el(g, 'path', { d: `M0 ${tabla}H${derecha}v9H0Z`, fill: tinte('laton-osc') });
    linea(g, `M0 ${tabla + 1}H${derecha}`, '#ffe0ac', 1.6, { 'stroke-opacity': 0.7 });
    el(g, 'path', { d: `M0 ${tabla + 9}H${derecha}v15H0Z`, fill: '#150c1c', 'fill-opacity': 0.35 });
    // The thickness of the hull, and the shadow it throws inside.
    linea(nave, P.abertura, '#1b1122', 3, { 'stroke-opacity': 0.75 });
    linea(g, P.abertura, '#120a1a', 26, { 'stroke-opacity': 0.28 });
  }

  /** The pilot looks at what travels, and the eyebrows say how it is going. */
  function dibujarCabina(): { mirar(x: number, y: number): void; cara(bien: boolean): void } {
    const { cx, cy, rx, ry } = SILUETA_DE_NAVE.cabina;
    const X = P.ox + cx * P.s;
    const Y = P.oy + cy * P.s;
    el(nave, 'ellipse', {
      cx: X,
      cy: Y,
      rx: rx * P.s,
      ry: ry * P.s,
      fill: 'url(#na-vidrio)',
      stroke: TINTA,
      'stroke-width': 3,
    });
    const brillo = `M${X - 128} ${Y - 40}C${X - 100} ${Y - 78} ${X - 50} ${Y - 98} ${X - 6} ${Y - 100}`;
    linea(nave, brillo, '#fff', 8, { 'stroke-opacity': 0.55 });
    // Three quarters, as in the story: the far eye is the smaller one.
    const ojos = [
      { dx: -40, dy: 0, r: 37, ceño: -13 },
      { dx: 56, dy: 6, r: 47, ceño: 13 },
    ].map(({ dx, dy, r, ceño }) => {
      const ojo = el(nave, 'g', { transform: `translate(${X + dx} ${Y + dy})` });
      const abierto = el(ojo, 'g', { class: 'na-parpadea' });
      el(abierto, 'ellipse', {
        rx: r * 0.92,
        ry: r,
        fill: '#fffaf2',
        stroke: TINTA,
        'stroke-width': 2.4,
      });
      const pupila = el(abierto, 'g', { class: 'na-pupila' });
      el(pupila, 'circle', { r: r * 0.5, fill: '#241a33' });
      el(pupila, 'circle', { cx: r * 0.17, cy: -r * 0.19, r: r * 0.16, fill: '#fff' });
      const ceja = el(ojo, 'g', { class: 'na-ceja' });
      const arco = `M${-r * 0.75} ${-r * 1.22}C${-r * 0.3} ${-r * 1.5} ${r * 0.3} ${-r * 1.5} ${r * 0.75} ${-r * 1.25}`;
      linea(ceja, arco, TINTA, 6);
      return { pupila, ceja, alcance: r * 0.38, ceño };
    });
    return {
      mirar: (x, y) => {
        for (const o of ojos)
          o.pupila.style.transform = `translate(${x * o.alcance}px, ${y * o.alcance}px)`;
      },
      cara: (bien) => {
        for (const o of ojos)
          o.ceja.style.transform = bien
            ? 'translateY(-9px)'
            : `translateY(4px) rotate(${o.ceño}deg)`;
      },
    };
  }

  /** Clear glass, open where the operator goes. */
  function dibujarCano(): void {
    for (const [a, b] of [
      [P.motor + 50 * e, acople[0]],
      [acople[1], P.fuente],
    ]) {
      el(nave, 'path', {
        d: `M${a} ${y - 24 * e}H${b}V${y + 24 * e}H${a}Z`,
        fill: '#120b1d',
        'fill-opacity': 0.5,
      });
      linea(nave, `M${a} ${y - 23 * e}H${b}M${a} ${y + 23 * e}H${b}`, '#d9c9dd', 2.2, {
        'stroke-opacity': 0.6,
        'stroke-linecap': 'butt',
      });
    }
  }

  /** A furnace bolted to the tail. Its dial is the goal: green is where the needle has to be. */
  function dibujarMotor(): { motor: SVGGElement; aguja: SVGGElement } {
    // The hull's skin covers its edge, so nothing sticks out while the door is shut.
    const recorte = el(nave, 'g', { 'clip-path': 'url(#na-corte)' });
    const m = el(el(recorte, 'g', { transform: `translate(${P.motor} ${y}) scale(${e})` }), 'g');
    const hierro = { fill: tinte('hierro'), stroke: TINTA, 'stroke-width': 2 };
    el(m, 'path', { d: 'M-40 -44C-62 -40-74 -24-84 -20V20C-74 24-62 40-40 44Z', ...hierro });
    el(m, 'path', {
      d: 'M-46 -56C-20 -72 26 -72 46 -52C56 -36 60 -18 60 0C60 18 56 36 46 52C26 72-20 72-46 56C-54 36-54 -36-46 -56Z',
      ...hierro,
    });
    linea(m, 'M-34 -55C-12 -64 18 -63 36 -49', '#fff', 3, { 'stroke-opacity': 0.4 });
    el(m, 'circle', { r: 45, fill: tinte('laton'), stroke: TINTA, 'stroke-width': 1.8 });
    el(m, 'circle', { r: 39, fill: '#fbf1dc' });

    const en = (lectura: number, r: number): string => {
      const a = (anguloDe(lectura) * Math.PI) / 180;
      return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    };
    const zona = `M${en(META_DEL_MOTOR - 2.4, 35)}A35 35 0 0 1 ${en(META_DEL_MOTOR + 2.4, 35)}`;
    linea(m, zona, '#4fae7c', 6, { 'stroke-linecap': 'butt' });
    for (const n of [0, 5, 10, 15, 20]) {
      linea(m, `M${en(n, 37)}L${en(n, n % 10 ? 34 : 32)}`, TINTA, 2);
      // The numbers are speeds: fuel has none.
      if (n % 10 || hueco.nave === 2) continue;
      const [tx, ty] = en(n, 24).split(' ').map(Number);
      letra(m, String(n), { x: tx, y: ty + 4.5, 'font-size': 13, fill: TINTA });
    }
    const a = el(m, 'g', { class: 'na-aguja' });
    el(a, 'path', { d: 'M-6 -2.6L16 -1V1L-6 2.6Z', fill: '#c9363f' });
    el(m, 'circle', { r: 4.6, fill: TINTA });
    return { motor: m, aguja: a };
  }

  /** Where it all comes from: the speed the ship goes at, or the tank with its mix. */
  function dibujarFuente(): void {
    const f = el(nave, 'g', { transform: `translate(${P.fuente + 6 * e} ${y}) scale(${e})` });
    const [primera] = hueco.entradas;
    if (typeof primera === 'number') {
      el(f, 'circle', { r: 40, fill: tinte('laton'), stroke: TINTA, 'stroke-width': 1.8 });
      el(f, 'circle', { r: 33, fill: '#2a1a33' });
      letra(f, String(primera), { y: 10, 'font-size': 30, fill: '#ffd27a' });
      return;
    }
    el(f, 'path', {
      d: 'M-30 -46C-12 -58 22 -58 36 -44V44C22 58-12 58-30 46Z',
      fill: '#2a1a33',
      stroke: '#d9c9dd',
      'stroke-width': 2.2,
    });
    el(f, 'path', {
      d: 'M-29 -14C-14 -20 4 -8 18 -14C26 -17 32 -14 35 -12V43C22 56-12 56-29 45Z',
      fill: '#f7a233',
    });
    for (const [cx, cy, r] of [
      [-12, 8, 8],
      [16, 20, 10],
      [-4, 34, 7],
      [20, -2, 5],
    ])
      el(f, 'circle', { cx, cy, r, fill: '#57b6f2' });
    linea(f, 'M-20 -34V24', '#fff', 4, { 'stroke-opacity': 0.4 });
  }

  /** The panel of "mídela en tu panel", wired to the coupling and not to any of the pieces. */
  function dibujarPanel(): SVGTextElement {
    const [px, py] = P.panel;
    const x = acople[1];
    const cable = `M${x} ${y - 30 * e}C${x - 4} ${y - 60 * e} ${x + 6} ${py + 10} ${px - 44 * e} ${py + 6}`;
    linea(nave, cable, '#1b1122', 6);
    linea(nave, cable, '#8ad1b2', 2.4);
    const q = el(nave, 'g', { transform: `translate(${px} ${py}) scale(${e})` });
    el(q, 'path', {
      d: 'M-46 -26L44 -24L47 25L-44 26Z',
      fill: tinte('hierro'),
      stroke: TINTA,
      'stroke-width': 2,
      'stroke-linejoin': 'round',
    });
    el(q, 'path', { d: 'M-38 -18L37 -17L39 18L-37 18Z', fill: '#12261f' });
    return letra(q, '', { y: 11, 'font-size': 30, fill: '#8ff0c4' });
  }

  /** The code this pipe is, with the operator in the color of its piece. */
  function dibujarCodigo(): SVGTSpanElement {
    const [cx, cy] = P.codigo.en;
    const t = el(nave, 'text', {
      x: cx,
      y: cy,
      'text-anchor': 'middle',
      class: 'na-mono na-codigo',
      'font-size': P.codigo.cuerpo,
    });
    const trozo = (texto: string, a: Atributos = {}): SVGTSpanElement => {
      const s = el(t, 'tspan', a);
      s.textContent = texto;
      return s;
    };
    const { fuente, resto } = codigoDelCano(hueco);
    trozo(fuente);
    // On a narrow screen it breaks where any editor would break it.
    trozo('.pipe(', P.codigo.renglones === 2 ? { x: cx, dy: P.codigo.cuerpo * 1.33 } : {});
    const operador = trozo('', { class: 'na-codigo-operador' });
    trozo(resto);
    return operador;
  }

  function dibujarAcople(x: number): void {
    const g = el(nave, 'g', { transform: `translate(${x} ${y}) scale(${e})` });
    el(g, 'path', {
      d: 'M-7 -32h14v64h-14z',
      fill: tinte('laton'),
      stroke: TINTA,
      'stroke-width': 1.6,
      'stroke-linejoin': 'round',
    });
    linea(g, 'M-3 -27V22', '#fff3cf', 2, { 'stroke-opacity': 0.6 });
  }

  /** Each operator is ONE object: it is in the pipe or on the shelf, and it flies between them. */
  function dibujarPiezas(): Readonly<
    Record<Operador, { boton: SVGGElement; cuerpo: SVGGElement; enEstante: string }>
  > {
    const lado = P.rotulo === 'lado';
    svg.classList.toggle('na-lado', lado);
    const armar = (operador: Operador, [sx, sy]: readonly [number, number]) => {
      const { dibujar, hace, pie } = DIBUJO[operador];
      const boton = el(nave, 'g', {
        class: 'na-pieza',
        role: 'button',
        tabindex: 0,
        'data-op': operador,
        'aria-label': `${operador}: ${hace.join(' ')}`,
      });
      // A still area takes the pointer, whole: what rises on hover is the drawing.
      el(boton, 'rect', {
        ...(lado
          ? { x: sx - 62, y: sy - 58, width: 262, height: 104 }
          : { x: sx - 91, y: sy - 84, width: 182, height: 244 }),
        fill: 'transparent',
      });
      const rotulo = el(boton, 'g', { class: 'na-rotulo' });
      const ancla = lado ? { x: sx + 62, 'text-anchor': 'start' } : { x: sx };
      const base = lado ? sy - 14 : sy + 88;
      letra(rotulo, operador, {
        ...ancla,
        y: base,
        'font-size': lado ? 22 : 29,
        class: 'na-mono na-nombre',
      });
      hace.forEach((texto, n) =>
        letra(rotulo, texto, {
          ...ancla,
          y: base + (lado ? 22 + n * 19 : 32 + n * 28),
          'font-size': lado ? 16.5 : 26,
          class: 'na-hace',
        }),
      );
      // What stays in its place on the shelf when the piece is in the pipe: the same drawing, faint,
      // so the place does not look like it has nothing. Its name goes down to the piece that is
      // working (wide plans only: a phone has no room under the pipe).
      const fantasma = el(boton, 'g', { class: 'na-fantasma', 'aria-hidden': 'true' });
      dibujar(el(fantasma, 'g'));
      if (lado) {
        const puesto = el(boton, 'g', { class: 'na-rotulo-puesto' });
        const x = P.hueco + radio + 14 * e;
        const base = y + 44 * e;
        letra(puesto, operador, {
          x,
          y: base,
          'text-anchor': 'start',
          'font-size': 20,
          class: 'na-mono na-nombre',
        });
        hace.forEach((texto, n) =>
          letra(puesto, texto, {
            x,
            y: base + 19 + n * 17,
            'text-anchor': 'start',
            'font-size': 15.5,
            class: 'na-hace',
          }),
        );
      }
      const cuerpo = el(boton, 'g', { class: 'na-cuerpo' });
      dibujar(el(cuerpo, 'g', { class: 'na-alza' }));
      boton.addEventListener('click', () => alElegir(operador));
      boton.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        if (!ev.repeat) alElegir(operador);
      });
      const k = P.enEstante;
      const enEstante = `translate(${sx}px, ${sy + (50 - pie) * k}px) scale(${k})`;
      fantasma.style.transform = enEstante;
      return { boton, cuerpo, enEstante };
    };
    const [a, b, c] = P.estante;
    return { map: armar('map', a), tap: armar('tap', b), filter: armar('filter', c) };
  }

  /** The hull's own skin over the opening, with what that side of the ship has on it. */
  function dibujarPuerta(): void {
    const g = el(el(nave, 'g', { 'clip-path': 'url(#na-corte)' }), 'g', { class: 'na-puerta' });
    el(g, 'path', { d: P.abertura, fill: tinte('casco') });
    el(g, 'path', { d: llevar(FRANJA, P), fill: pal.acento, 'fill-opacity': 0.9 });
    const cy = P.oy + 10 * P.s;
    for (const cx of [470, 600])
      el(g, 'circle', {
        cx,
        cy,
        r: 4.4 * P.s,
        fill: '#ffd68a',
        stroke: TINTA,
        'stroke-opacity': 0.6,
        'stroke-width': 2.5,
      });
    const calco = el(g, 'g', { transform: `translate(750 ${cy}) scale(${P.s * 1.1})` });
    if (equipo.calco) dibujarPieza(calco, equipo.calco, defs, `na-${hueco.nave}`);
    else
      el(calco, 'path', {
        d: CALCOS[hueco.nave],
        fill: hueco.nave === 2 ? '#e2a65a' : pal.acento,
        stroke: TINTA,
        'stroke-opacity': 0.6,
        'stroke-width': 0.35,
      });
    linea(g, P.abertura, TINTA, 3, { 'stroke-opacity': 0.4 });
  }

  /* ── the movement ────────────────────────────────────────────────────────────────────────── */

  const timers = new Set<number>();
  /** Each run has its turn: a newer one, or leaving, makes the older ones stop where they are. */
  let turno = 0;

  const espera = (ms: number): Promise<void> =>
    new Promise((listo) => {
      if (quieto) return listo();
      const id = window.setTimeout(() => {
        timers.delete(id);
        listo();
      }, ms);
      timers.add(id);
    });

  const puesto = (x: number, alto = y, k = 1): string =>
    `translate(${x}px, ${alto}px) scale(${k * e})`;
  const llevarA = (g: Element, de: string, a: string, duration: number, easing = 'linear') =>
    g.animate([{ transform: de }, { transform: a }], {
      duration: quieto ? 0 : duration,
      easing,
      fill: 'forwards',
    }).finished;

  const marcar = (lectura: number): void => {
    aguja.style.transform = `rotate(${anguloDe(lectura)}deg)`;
  };
  /** `fuerza` from 0 to 1: the flame is what the engine does with what it gets. */
  const soplar = (fuerza: number): void => {
    llama.style.transform = `scale(${0.25 + fuerza * 0.95}, ${0.35 + fuerza * 0.65})`;
    humo.style.opacity = fuerza < 0.2 ? '1' : '0';
  };

  function enchufar(operador: Operador): void {
    for (const op of OPERADORES) {
      const { boton, cuerpo, enEstante } = piezas[op];
      const va = op === operador;
      cuerpo.style.transform = va ? puesto(P.hueco) : enEstante;
      boton.classList.toggle('na-pieza--puesta', va);
      boton.setAttribute('aria-pressed', String(va));
    }
    enCodigo.textContent = operador;
    enCodigo.setAttribute('data-op', operador);
  }

  /** Back to before anything runs: an empty pipe and an engine barely on. */
  function vaciar(): void {
    capa.replaceChildren();
    piezas.filter.cuerpo.classList.remove('na-con-agua');
    if (panel) panel.textContent = '';
    marcar(0);
    soplar(0.25);
    piloto?.cara(false);
  }

  async function viajar(operador: Operador, entra: unknown, mio: number): Promise<void> {
    const sale = loQueSale(operador, entra, hueco.cuenta);
    const valor = dibujarValor(capa, entra);
    const { boton, cuerpo } = piezas[operador];
    piloto?.mirar(-0.6, 0.35);
    // What does not pass is stopped by the mesh, not by the middle of the piece.
    const hasta = sale.pasa ? P.hueco : P.hueco + 27 * e;
    await llevarA(valor, puesto(P.fuente - 40 * e), puesto(hasta), IDA_MS);
    // Left behind by a newer run or by leaving: it does not stay stuck in the pipe.
    if (mio !== turno) {
      valor.remove();
      return;
    }

    boton.classList.remove('na-obra');
    void boton.getBoundingClientRect();
    boton.classList.add('na-obra');
    if (panel) panel.textContent = String(entra);

    if (!sale.pasa) {
      const frasco = puesto(P.hueco + 24 * e, y + 61 * e, 0.72);
      await llevarA(valor, puesto(hasta), frasco, CAIDA_MS, 'ease-in');
      if (entra !== 'agua') {
        // The stream keeps dropping them: each one shows where it went, and then makes room.
        await espera(ENGRANAJES_MS);
        return valor.remove();
      }
      if (mio !== turno) {
        valor.remove();
        return;
      }
      valor.remove();
      cuerpo.classList.add('na-con-agua');
      return;
    }
    let va = valor;
    if (operador === 'map') {
      valor.remove();
      await espera(ENGRANAJES_MS);
      // `undefined` is what the function returned: there is nothing to send down the pipe.
      if (mio !== turno || sale.valor === undefined) return;
      va = dibujarValor(capa, sale.valor);
    }
    piloto?.mirar(-1, 0.45);
    await llevarA(va, puesto(P.hueco), puesto(P.motor + 20 * e), IDA_MS);
    va.remove();
  }

  async function correr(operador: Operador, corrida: Corrida): Promise<boolean> {
    const mio = ++turno;
    vaciar();
    enchufar(operador);
    await espera(ENCHUFE_MS);
    await Promise.all(
      hueco.entradas.map(async (entra, i) => {
        await espera(i * ENTRE_VALORES_MS);
        if (mio === turno) await viajar(operador, entra, mio);
      }),
    );
    if (mio !== turno) return false;

    const lectura = agujaDelMotor(corrida);
    const sano = corrida.salud === 'healthy';
    marcar(lectura);
    soplar(Math.max(0.12, lectura / META_DEL_MOTOR));
    piloto?.cara(sano);
    piloto?.mirar(sano ? 0.5 : -0.8, sano ? -0.1 : 0.5);
    if (!quieto) {
      const golpe = (n: Element, pasos: readonly string[], duration: number) =>
        n.animate(
          pasos.map((transform) => ({ transform })),
          { duration, easing: 'ease-in-out' },
        );
      if (sano) golpe(nave, ['none', 'translateX(-10px)', 'translateX(22px)', 'none'], 700);
      else golpe(motor, ['none', 'translateX(-5px)', 'translateX(5px)', 'none'], 280);
    }
    void fluir(operador, mio);
    return true;
  }

  /**
   * After the run the pipe keeps going: a stream never stops, and a piece that changes nothing
   * while nothing flows feels dead when it is touched. It goes on until another run or leaving.
   */
  async function fluir(operador: Operador, mio: number): Promise<void> {
    for (let i = 0; !quieto;) {
      await espera(FLUJO_MS);
      // Reduced motion can be turned on with the sheet open: it is read again every time.
      if (mio !== turno || sinMovimiento()) return;
      // A hidden tab holds the animations back while the timer goes on: they would pile up.
      if (document.hidden) continue;
      void viajar(operador, hueco.entradas[i++ % hueco.entradas.length], mio);
    }
  }

  /** Where the ship is in the story, in this scene's own coordinates. */
  function lugarEnLaHistoria(chica: SVGGraphicsElement | null): string {
    const suya = chica?.getScreenCTM();
    const mia = svg.getScreenCTM();
    const [vx, vy, ancho, alto] = P.vista;
    const m =
      suya && mia
        ? mia.inverse().multiply(suya)
        : new DOMMatrix([1, 0, 0, 1, vx + ancho / 2, vy + alto / 2]);
    const k = 1 / P.s;
    const n = new DOMMatrix([m.a, m.b, m.c, m.d, m.e, m.f]).scale(k).translate(-P.ox, -P.oy);
    return `matrix(${[n.a, n.b, n.c, n.d, n.e, n.f].map((q) => q.toFixed(4)).join(', ')})`;
  }
  const DE_CERCA = 'matrix(1, 0, 0, 1, 0, 0)';

  /**
   * The final value is set first and the animation only covers the way there, so cutting it short
   * (leaving while still going in) starts from wherever the camera is. The way itself is
   * `fotosDelVuelo`.
   */
  let vuelo: Animation | null = null;
  const comoTexto = (m: DOMMatrixReadOnly): string =>
    `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map((q) => q.toFixed(5)).join(', ')})`;

  function viajarA(destino: string, ms: number): void {
    const desde = new DOMMatrix(getComputedStyle(camara).transform);
    vuelo?.cancel();
    vuelo = null;
    camara.style.transform = destino;
    if (quieto || ms <= 0) return;
    const [vx, vy, ancho, alto] = P.vista;
    const fotos = fotosDelVuelo(desde, new DOMMatrix(destino), {
      x: vx + ancho / 2,
      y: vy + alto / 2,
    }).map((m) => ({ transform: comoTexto(m) }));
    const este = camara.animate(fotos, {
      duration: ms,
      easing: 'cubic-bezier(0.45, 0, 0.25, 1)',
    });
    vuelo = este;
    este.finished.then(
      () => {
        if (vuelo === este) vuelo = null;
      },
      () => undefined,
    );
  }

  const acercar = (): void => {
    vuelo?.cancel();
    vuelo = null;
    camara.style.transform = DE_CERCA;
    svg.classList.add('na-cerca');
  };

  vaciar();
  enchufar(inicial);
  return {
    async entrar(desde) {
      const mio = ++turno;
      camara.style.transform = lugarEnLaHistoria(desde);
      svg.classList.add('na-cerca');
      viajarA(DE_CERCA, VUELO_MS);
      await espera(ENTRADA_MS);
      return mio === turno;
    },
    salir(hacia) {
      turno += 1;
      svg.classList.remove('na-cerca');
      viajarA(lugarEnLaHistoria(hacia), SALIDA_VUELO_MS);
    },
    quedarse: acercar,
    correr,
    soltar() {
      turno += 1;
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      svg.replaceChildren();
    },
  };
}
