import { limitar } from '../../libs/muelle';

/**
 * How the ships fly over the base and to the next planet. No DOM here: only numbers, tried in the
 * spec. Every step is solved exactly instead of added up, so the flight is the same at 165 frames per
 * second and at 60. Lengths are the base's units (`base-escena.ts`) and angles are radians,
 * clockwise from the world's up.
 */

export interface Planeta {
  readonly x: number;
  readonly y: number;
  readonly radio: number;
  /**
   * How much higher than round the ground is at an angle, for who built hills there: the lowest a ship
   * flies goes up and down with them. Without it, the planet is round.
   */
  readonly suelo?: (angulo: number) => number;
}

export function sueloDe(p: Planeta, angulo: number): number {
  return p.suelo?.(angulo) ?? 0;
}

/** Where the hand pushes, on the screen: right and down are positive, and a length of 1 is all of it. */
export interface Mando {
  readonly x: number;
  readonly y: number;
}

export const SIN_MANDO: Mando = { x: 0, y: 0 };

export interface Movil {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Nave extends Movil {
  /** Which way is up for whoever looks: away from the ground flying low, and still out in space. */
  arriba: number;
  /** Over the ground of the closest planet. */
  altura: number;
  /** Which planet that is, in the world's list. */
  cerca: number;
  /** What is left of the push of the last lights, from 0 to 1. */
  impulso: number;
  /** How much what it carries slows it, from 0 to 1. */
  lastre: number;
}

export interface Punto {
  readonly x: number;
  readonly y: number;
}

export interface Mundo {
  readonly planetas: readonly Planeta[];
  /** The way from one planet to the other, point by point: far from it, the wind brings the ship back. */
  readonly camino: readonly Punto[];
}

/** Nothing flies lower: there the belly of the ship brushes the grass. */
export const ALTURA_MINIMA = 64;

const VELOCIDAD_BAJA = 470;
export const VELOCIDAD_DE_CRUCERO = 900;
/** How much faster the push of a light makes it, at its strongest. */
const EMPUJE_DE_LA_LUZ = 0.3;
const DURA_EL_EMPUJE_S = 1.5;
/** And how much slower a weight makes it. */
const FRENO_DE_LA_PESA = 0.32;
/** How soon the ship answers the hand, and how soon it stops once the hand lets go. */
const RESPONDE_S = 0.26;
const FLOTA_S = 0.55;
/** The ground brakes by itself, more the closer it is: arriving is never a crash. */
const FRENO_DEL_SUELO = 3.2;
/** This far over a hill the ship does not go up with it anymore. */
const SIGUE_AL_SUELO_HASTA = 420;
/** The view turns to the ground's up no faster than this, in radians per second. */
const GIRO_TOPE = 1.25;
/** From here to there the wind goes from nothing to as strong as the engine. */
const VIENTO = { desde: 1100, hasta: 1900 } as const;

/** From 0 to 1 between two values, slow at both ends. */
export function suavizar(valor: number, desde: number, hasta: number): number {
  const t = limitar((valor - desde) / (hasta - desde), 0, 1);
  return t * t * (3 - 2 * t);
}

/** The same angle, between half a turn back and half a turn ahead. */
export function vuelta(angulo: number): number {
  const a = (angulo + Math.PI) % (2 * Math.PI);
  return (a < 0 ? a + 2 * Math.PI : a) - Math.PI;
}

/** How much of the way to its goal something covers in `dt`, if it takes about `tarda` seconds. */
export function parte(dt: number, tarda: number): number {
  return 1 - Math.exp(-dt / tarda);
}

/** How much the planet is the ground: all of it flying low, nothing out in space. */
export function apego(altura: number): number {
  return 1 - suavizar(altura, 280, 1050);
}

export function velocidadTope(altura: number): number {
  return VELOCIDAD_BAJA + (VELOCIDAD_DE_CRUCERO - VELOCIDAD_BAJA) * suavizar(altura, 260, 1500);
}

/** The angle at which a point stands over a planet. */
export function anguloSobre(p: Planeta, x: number, y: number): number {
  return Math.atan2(x - p.x, p.y - y);
}

/** The point at an angle and a height over a planet's ground. */
export function sobre(p: Planeta, angulo: number, altura: number): { x: number; y: number } {
  const r = p.radio + altura;
  return { x: p.x + Math.sin(angulo) * r, y: p.y - Math.cos(angulo) * r };
}

export function naveEn(x: number, y: number, mundo: Mundo): Nave {
  const n: Nave = { x, y, vx: 0, vy: 0, arriba: 0, altura: 0, cerca: 0, impulso: 0, lastre: 0 };
  medir(n, mundo.planetas);
  n.arriba = anguloSobre(mundo.planetas[n.cerca], x, y);
  return n;
}

function medir(n: Nave, planetas: readonly Planeta[]): void {
  n.altura = Infinity;
  planetas.forEach((p, i) => {
    const altura = Math.hypot(n.x - p.x, n.y - p.y) - p.radio;
    if (altura >= n.altura) return;
    n.altura = altura;
    n.cerca = i;
  });
}

/** The closest point of the way: which one it is (2.5 is halfway from the third to the fourth) and how far. */
export function enElCamino(
  camino: readonly Punto[],
  x: number,
  y: number,
): { readonly avance: number; readonly x: number; readonly y: number; readonly lejos: number } {
  let mejor = { avance: 0, x: camino[0].x, y: camino[0].y, lejos: Infinity };
  for (let i = 0; i + 1 < camino.length; i++) {
    const a = camino[i];
    const dx = camino[i + 1].x - a.x;
    const dy = camino[i + 1].y - a.y;
    const t = limitar(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    const lejos = Math.hypot(px - x, py - y);
    if (lejos < mejor.lejos) mejor = { avance: i + t, x: px, y: py, lejos };
  }
  return mejor;
}

/** One step of the captain's ship. */
export function volar(n: Nave, mando: Mando, mundo: Mundo, dt: number): void {
  const planeta = mundo.planetas[n.cerca];
  const r = Math.hypot(n.x - planeta.x, n.y - planeta.y) || 1;
  /** Away from the planet; its quarter turn, (−uy, ux), runs along the ground clockwise. */
  const ux = (n.x - planeta.x) / r;
  const uy = (n.y - planeta.y) / r;
  const pegada = apego(n.altura);

  const cos = Math.cos(n.arriba);
  const sin = Math.sin(n.arriba);
  const tope =
    velocidadTope(n.altura) *
    (1 + EMPUJE_DE_LA_LUZ * n.impulso) *
    (1 - FRENO_DE_LA_PESA * n.lastre);
  let quiereX = (mando.x * cos - mando.y * sin) * tope;
  let quiereY = (mando.x * sin + mando.y * cos) * tope;
  if (pegada < 1) {
    const { x, y, lejos } = enElCamino(mundo.camino, n.x, n.y);
    const viento =
      ((1 - pegada) * tope * suavizar(lejos, VIENTO.desde, VIENTO.hasta)) / Math.max(lejos, 1);
    quiereX += (x - n.x) * viento;
    quiereY += (y - n.y) * viento;
  }

  const tarda = mando.x === 0 && mando.y === 0 ? FLOTA_S : RESPONDE_S;
  const llega = parte(dt, tarda);
  const mueveX = quiereX * dt + (n.vx - quiereX) * tarda * llega;
  const mueveY = quiereY * dt + (n.vy - quiereY) * tarda * llega;
  n.vx += (quiereX - n.vx) * llega;
  n.vy += (quiereY - n.vy) * llega;

  const corre = mueveY * ux - mueveX * uy;
  let sube = mueveX * ux + mueveY * uy;
  const antes = Math.atan2(ux, -uy);
  const suelo = sueloDe(planeta, antes);
  const aire = n.altura - suelo - ALTURA_MINIMA;
  const baja = -aire * parte(dt, 1 / FRENO_DEL_SUELO);
  if (sube < baja) {
    sube = baja;
    // What the ground stopped is not speed anymore.
    const deMas = Math.min(0, n.vx * ux + n.vy * uy + aire * FRENO_DEL_SUELO);
    n.vx -= deMas * ux;
    n.vy -= deMas * uy;
  }

  // Flying low the way goes around the planet; out in space, straight.
  const redondo = antes + corre / (r + sube / 2);
  sube +=
    (sueloDe(planeta, redondo) - suelo) *
    (1 - suavizar(n.altura - suelo, ALTURA_MINIMA, SIGUE_AL_SUELO_HASTA));
  const rectoX = n.x + sube * ux - corre * uy;
  const rectoY = n.y + sube * uy + corre * ux;
  n.x = rectoX + (planeta.x + Math.sin(redondo) * (r + sube) - rectoX) * pegada;
  n.y = rectoY + (planeta.y - Math.cos(redondo) * (r + sube) - rectoY) * pegada;

  // The speed and the view turn with the ground: holding "right" goes around at the same height.
  const ahora = anguloSobre(planeta, n.x, n.y);
  const giro = vuelta(ahora - antes) * pegada;
  const c = Math.cos(giro);
  const s = Math.sin(giro);
  [n.vx, n.vy] = [n.vx * c - n.vy * s, n.vx * s + n.vy * c];
  n.arriba += giro;
  // Out in space up is the world's: both planets are reached from above.
  const falta = vuelta(vuelta(ahora) * pegada - n.arriba);
  n.arriba += limitar(falta * parte(dt, 0.28), -GIRO_TOPE * dt, GIRO_TOPE * dt);

  n.impulso *= 1 - parte(dt, DURA_EL_EMPUJE_S);
  medir(n, mundo.planetas);
}

/**
 * What follows something that moves (the other ships, Angie, the camera): it lags when the one ahead
 * speeds up and catches up without passing it. `rapidez` is how tight, per second. Solved exactly,
 * for a goal that moves at (gvx, gvy) during the step.
 */
export function perseguir(
  m: Movil,
  metaX: number,
  metaY: number,
  gvx: number,
  gvy: number,
  rapidez: number,
  dt: number,
): void {
  const e = Math.exp(-rapidez * dt);
  const x = m.x - (metaX - gvx * dt);
  const y = m.y - (metaY - gvy * dt);
  const bx = m.vx - gvx + rapidez * x;
  const by = m.vy - gvy + rapidez * y;
  m.x = metaX + (x + bx * dt) * e;
  m.y = metaY + (y + by * dt) * e;
  m.vx = gvx + (m.vx - gvx - rapidez * bx * dt) * e;
  m.vy = gvy + (m.vy - gvy - rapidez * by * dt) * e;
}

/** How the ship carries itself: it only shows where it goes, it does not change it. */
export interface Porte {
  /** From 1, facing right, to −1, facing left. */
  lado: number;
  haciaDonde: 1 | -1;
  /** The nose up, in radians. */
  cabeceo: number;
  /** The flame: 0 floating, 1 at full. */
  motor: number;
}

export const PORTE_QUIETO: Readonly<Porte> = { lado: 1, haciaDonde: 1, cabeceo: 0, motor: 0 };

const CABECEO_TOPE = 1.35;
const VUELTA_S = 0.34;

/** `mando` counts besides the speed: the nose turns before the ship does. */
export function acomodar(p: Porte, n: Nave, mando: Mando, dt: number): void {
  const cos = Math.cos(n.arriba);
  const sin = Math.sin(n.arriba);
  const tope = velocidadTope(n.altura);
  const x = (n.vx * cos + n.vy * sin) / tope + mando.x * 0.8;
  const y = (n.vy * cos - n.vx * sin) / tope + mando.y * 0.8;
  if (Math.abs(x) > 0.12) p.haciaDonde = x > 0 ? 1 : -1;
  p.lado = limitar(p.lado + (p.haciaDonde * 2 * dt) / VUELTA_S, -1, 1);
  const fuerza = Math.min(1, Math.hypot(x, y) * 1.4);
  const quiere = Math.atan2(-y, Math.max(Math.abs(x), 0.1)) * fuerza;
  p.cabeceo += (limitar(quiere, -CABECEO_TOPE, CABECEO_TOPE) - p.cabeceo) * parte(dt, 0.12);
  p.motor += (Math.min(1, Math.hypot(mando.x, mando.y)) - p.motor) * parte(dt, 0.09);
}
