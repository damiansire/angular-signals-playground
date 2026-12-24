import { limitar } from '../../libs/muelle';
import { parte, suavizar, vuelta, type Nave, type Punto } from './vuelo-fisica';

/**
 * The scales on the way to the twin planets: carrying a weight to one of them is a `set()`. Each scale
 * holds a signal, and says whether the new weight is another value or the same one, which is what
 * `equal` decides. No DOM here: the drawing is `balanza.component.ts`.
 */

const GRADO = Math.PI / 180;

export interface Coordenadas {
  readonly x: number;
  readonly y: number;
}
export type Valor = number | Coordenadas;

export interface PesaDelCamino {
  /** What is written on the scale: a new object each time it is carried, as `set({ … })` does. */
  readonly valor: () => Valor;
  /** How far over the way it floats. Close to it, whoever follows the lights takes it. */
  readonly encima: number;
}

export interface Balanza {
  readonly id: 'numeros' | 'copias' | 'criterio';
  /** How much of the way there is behind when its lines are said, from 0 to 1. */
  readonly parte: number;
  readonly inicial: () => Valor;
  readonly equal?: (a: Valor, b: Valor) => boolean;
  readonly pesas: readonly PesaDelCamino[];
}

const lugar = (x: number, y: number) => (): Coordenadas => ({ x, y });

export function mismoLugar(a: Valor, b: Valor): boolean {
  if (typeof a === 'number' || typeof b === 'number') return a === b;
  return a.x === b.x && a.y === b.y;
}

/**
 * Whoever follows Angie takes the first one, even cutting the turn. The other one is on the side where
 * nobody goes without wanting to: over the way at the first scale, and under it at the last one, where
 * the way comes down and everybody flies over it.
 */
const EN_EL_CAMINO = 30;
const ARRIBA = 650;
const ABAJO = -600;

/** In the order of what they say: seven twice, the coordinates copied, and the one that chooses. */
export const BALANZAS: readonly Balanza[] = [
  {
    id: 'numeros',
    parte: 0.18,
    inicial: () => 7,
    pesas: [
      { valor: () => 7, encima: EN_EL_CAMINO },
      { valor: () => 9, encima: ARRIBA },
    ],
  },
  {
    id: 'copias',
    parte: 0.43,
    inicial: lugar(3, 4),
    pesas: [{ valor: lugar(3, 4), encima: EN_EL_CAMINO }],
  },
  {
    id: 'criterio',
    parte: 0.79,
    inicial: lugar(3, 4),
    equal: mismoLugar,
    pesas: [
      { valor: lugar(3, 4), encima: EN_EL_CAMINO },
      { valor: lugar(5, 1), encima: ABAJO },
    ],
  },
];

export function balanzasDe(destino: number): readonly Balanza[] {
  return destino === 4 ? BALANZAS : [];
}

/** What fits on a weight. */
export function rotuloDe(v: Valor): string {
  return typeof v === 'number' ? String(v) : `${v.x},${v.y}`;
}
/** The same, as it is written in the code. */
export function literalDe(v: Valor): string {
  return typeof v === 'number' ? String(v) : `{ x: ${v.x}, y: ${v.y} }`;
}

/** Where a scale floats: its ground, under the light it is next to. */
export interface Isla extends Punto {
  readonly luz: number;
}

/** The ground of a scale, under the way: the ship passes over its beam. */
const BAJO_EL_CAMINO = 350;
/** The weights wait this many lights before their scale. */
const ANTES_DE_LA_BALANZA = 5;

/** The lights before the first scale and after the last one: leaving and landing need them free. */
const LIBRES = { alSalir: 9, alLlegar: 12 } as const;

/** Where the way is the most level around a light: steep, it would go through the scale. */
function laMasPareja(camino: readonly Punto[], cerca: number): number {
  const sube = (i: number): number => Math.abs(camino[i + 1].y - camino[i - 1].y);
  let mejor = cerca;
  for (let i = cerca - 3; i <= cerca + 3; i++)
    if (i > 0 && i + 1 < camino.length && sube(i) < sube(mejor)) mejor = i;
  return mejor;
}

/** Each one at the rise closest to its lines: the way is as long as the talk, and in English it is shorter. */
export function islasDe(
  balanzas: readonly Balanza[],
  camino: readonly Punto[],
  luzDeLaCresta: (cresta: number) => number,
): readonly Isla[] {
  const crestas: number[] = [];
  for (let c = 0; luzDeLaCresta(c) <= camino.length - LIBRES.alLlegar; c++)
    if (luzDeLaCresta(c) >= LIBRES.alSalir) crestas.push(luzDeLaCresta(c));
  return balanzas.map((b) => {
    const suya = b.parte * camino.length;
    const cresta = crestas.reduce((a, c) => (Math.abs(c - suya) < Math.abs(a - suya) ? c : a));
    const luz = laMasPareja(camino, Math.round(cresta));
    return { luz, x: camino[luz].x, y: camino[luz].y + BAJO_EL_CAMINO };
  });
}

/** From the ship, or from where it hangs, to the middle of the weight, and to what it stands on. */
export const CUERDA = { alMedio: 128, alPie: 186 } as const;
/** Over the ground of the scale, the pan that waits for the weight. */
export const PLATO = { x: 130, y: -62 } as const;

export interface PesaSuelta {
  readonly isla: number;
  readonly valor: () => Valor;
  readonly alcance: number;
  readonly casa: Punto;
  /** It waits, hangs from the captain, flies to the pan, or is put away until it comes back. */
  estado: 'espera' | 'cuelga' | 'vuela' | 'guardada';
  /** Where its rope is held. */
  x: number;
  y: number;
  /** How much it swings, and how fast. In radians. */
  angulo: number;
  gira: number;
  /** Since when it is in that state, in seconds. */
  hace: number;
  /** From where the captain let it go. */
  desde: Punto;
}

/** The point this far over the way at one of its lights, square to where it goes. */
export function alCostado(camino: readonly Punto[], luz: number, encima: number): Punto {
  const { x, y } = camino[luz];
  const antes = camino[Math.max(0, luz - 1)];
  const despues = camino[Math.min(camino.length - 1, luz + 1)];
  const dx = despues.x - antes.x;
  const dy = despues.y - antes.y;
  const k = encima / (Math.hypot(dx, dy) || 1);
  return { x: x + dy * k, y: y - dx * k };
}

export function pesasDe(
  balanzas: readonly Balanza[],
  islas: readonly Isla[],
  camino: readonly Punto[],
): PesaSuelta[] {
  return balanzas.flatMap((b, isla) =>
    b.pesas.map(({ valor, encima }): PesaSuelta => {
      const p = alCostado(camino, islas[isla].luz - ANTES_DE_LA_BALANZA, encima);
      const casa = { x: p.x, y: p.y - CUERDA.alMedio };
      const quieta = { angulo: 0, gira: 0, hace: 0, desde: casa };
      const alcance = encima === EN_EL_CAMINO ? LA_ENGANCHA.enElCamino : LA_ENGANCHA.aUnLado;
      return { isla, valor, alcance, casa, ...casa, estado: 'espera', ...quieta };
    }),
  );
}

/** How close the ship has to pass to take a weight, and to a scale for the weight to go to its pan. */
const LA_ENGANCHA = { enElCamino: 370, aUnLado: 185 } as const;
const LA_SUELTA = 760;
/** This many lights past its scale, a weight nobody put there goes back. */
const SE_PASO = 3.5;
const VUELA_S = 0.44;
/** The scale takes this long to answer; the ship gets its speed back once it was seen. */
const CONTESTA_S = 1;
const VUELVE_S = 2.6;
/** The swing: how fast it is, how soon it dies, and how far back the speed holds it. */
const VAIVEN = { rapidez: 6.2, freno: 0.24, tope: 0.62, porVelocidad: 0.0007 } as const;

function balancear(p: PesaSuelta, quiere: number, dt: number): void {
  const { rapidez: w, freno } = VAIVEN;
  const oscila = w * Math.sqrt(1 - freno * freno);
  const e = Math.exp(-freno * w * dt);
  const cos = Math.cos(oscila * dt);
  const sin = Math.sin(oscila * dt) / oscila;
  const x = p.angulo - quiere;
  const v = p.gira;
  p.angulo = quiere + e * (x * cos + (v + freno * w * x) * sin);
  p.gira = e * (v * cos - (freno * w * v + w * w * x) * sin);
}

function pasarA(p: PesaSuelta, estado: PesaSuelta['estado']): void {
  p.estado = estado;
  p.hace = 0;
}

/**
 * One step of the weights. The captain carries one at a time and gets slower with it; close to its
 * scale it goes to the pan by itself. Returns the one that has just landed there.
 */
export function acarrear(
  pesas: readonly PesaSuelta[],
  islas: readonly Isla[],
  n: Nave,
  avance: number,
  dt: number,
): PesaSuelta | null {
  let puesta: PesaSuelta | null = null;
  let pesa = 0;
  if (!pesas.some((p) => p.estado === 'cuelga' || p.estado === 'vuela')) {
    const lejos = ({ casa }: PesaSuelta): number =>
      Math.hypot(casa.x - n.x, casa.y + CUERDA.alMedio - n.y);
    const cerca = pesas.filter((p) => p.estado === 'espera' && lejos(p) < p.alcance);
    if (cerca.length) pasarA(cerca.sort((a, b) => lejos(a) - lejos(b))[0], 'cuelga');
  }
  for (const p of pesas) {
    p.hace += dt;
    const isla = islas[p.isla];
    if (p.estado === 'cuelga') {
      pesa = 1;
      // Taken without a jump: the rope tightens in a moment.
      const llega = parte(dt, 0.05 + 0.1 * (1 - suavizar(p.hace, 0, 0.4)));
      p.x = p.hace > 0.6 ? n.x : p.x + (n.x - p.x) * llega + n.vx * dt * (1 - llega);
      p.y = p.hace > 0.6 ? n.y : p.y + (n.y - p.y) * llega + n.vy * dt * (1 - llega);
      const aUnLado = n.vx * Math.cos(n.arriba) + n.vy * Math.sin(n.arriba);
      balancear(p, limitar(aUnLado * VAIVEN.porVelocidad, -VAIVEN.tope, VAIVEN.tope), dt);
      if (Math.hypot(isla.x - n.x, isla.y - n.y) < LA_SUELTA) {
        p.desde = { x: p.x, y: p.y };
        pasarA(p, 'vuela');
      } else if (avance > isla.luz + SE_PASO) pasarA(p, 'guardada');
    } else if (p.estado === 'vuela') {
      pesa = 1;
      const t = suavizar(p.hace, 0, VUELA_S);
      p.x = p.desde.x + (isla.x + PLATO.x - p.desde.x) * t;
      const sube = Math.sin(Math.PI * t) * 60;
      p.y = p.desde.y + (isla.y + PLATO.y - CUERDA.alPie - p.desde.y) * t - sube;
      balancear(p, 0, dt);
      if (p.hace < VUELA_S) continue;
      puesta = p;
      pasarA(p, 'guardada');
    } else if (p.estado === 'guardada') {
      if (p.hace < CONTESTA_S && puesta !== p) pesa = 1;
      if (p.hace < VUELVE_S) continue;
      Object.assign(p, p.casa, { angulo: 0, gira: 0 });
      pasarA(p, 'espera');
    }
  }
  n.lastre += (pesa - n.lastre) * parte(dt, 0.3);
  return puesta;
}

/** Whether something is still going on without anybody flying. */
export function siguenSolas(pesas: readonly PesaSuelta[]): boolean {
  return pesas.some((p) => p.estado === 'vuela' || p.estado === 'guardada');
}

/** From how far a scale asks to be looked at, in units. */
const SE_MIRA = { del_todo: 620, nada: 1500 } as const;

/** What the camera should not leave out: the closest scale, and how much. */
export function loQueHayQueVer(
  islas: readonly Isla[],
  n: Nave,
): (Punto & { readonly cuanto: number }) | null {
  let mejor: (Punto & { cuanto: number }) | null = null;
  for (const { x, y } of islas) {
    const lejos = Math.hypot(x - n.x, y - n.y);
    const cuanto = 1 - suavizar(lejos, SE_MIRA.del_todo, SE_MIRA.nada);
    if (cuanto > (mejor?.cuanto ?? 0)) mejor = { x, y, cuanto };
  }
  return mejor;
}

/** How much a weight leans on the screen. */
export function inclinacion(p: PesaSuelta, arriba: number): number {
  return +(vuelta(arriba + p.angulo) / GRADO).toFixed(2);
}
