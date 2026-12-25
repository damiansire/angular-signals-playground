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
}

/** Where the hand pushes, on the screen: right and down are positive, and a length of 1 is all of it. */
export interface Mando {
  readonly x: number;
  readonly y: number;
  /** To settle: it moves that way with its nose level, instead of turning to fly there. */
  readonly posa?: boolean;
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
  /** Where the nose points, in the world: from the right, clockwise. It flies there. */
  nariz: number;
  /** How fast the nose turns, in radians per second. */
  dobla: number;
  /** How much the lights taken in a row push it, from 0 to 1. */
  impulso: number;
  /** Since the last light, in seconds. */
  sinLuz: number;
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

const VELOCIDAD_BAJA = 540;
export const VELOCIDAD_DE_CRUCERO = 950;
/** How much faster the lights in a row make it, at their most, and how many it takes. */
const EMPUJE_DE_LAS_LUCES = 0.48;
const LUCES_PARA_TODO = 9;
/** Missing one, the push goes away little by little: nothing is lost at once. */
const AGUANTA_SIN_LUZ_S = 0.45;
const SE_VA_EL_EMPUJE_S = 0.9;
/** And how much slower a weight makes it. */
const FRENO_DE_LA_PESA = 0.32;
/** How soon the engine answers the hand, and how soon the ship stops once the hand lets go. */
const RESPONDE_S = 0.15;
const FLOTA_S = 0.3;
const SE_POSA_S = 0.26;
/** In a turn it still slides a little to where it was going: that is what it weighs. */
const DERRAPA_S = 0.17;
/**
 * The nose turns faster the further it is from where the hand asks, and never faster than the limit:
 * almost on the spot when the ship is slow, and in a wide curve at cruising speed.
 */
const TIMON = { rapidez: 10, tarda: 0.05, lenta: 8.5, crucero: 3.7, nivela: 4 } as const;
/** Turning around, the engine waits for the nose. */
const MOTOR_DE_ESPALDAS = 0.12;
/** Nose and speed change together, so they go in little steps, the same at any frame rate. */
const PASO_S = 1 / 240;
/** The ground brakes by itself, more the closer it is: arriving is never a crash. */
const FRENO_DEL_SUELO = 3.2;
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
  const quieta = { vx: 0, vy: 0, dobla: 0, impulso: 0, sinLuz: 0, lastre: 0 };
  const n: Nave = { x, y, ...quieta, arriba: 0, nariz: 0, altura: 0, cerca: 0 };
  medir(n, mundo.planetas);
  n.arriba = anguloSobre(mundo.planetas[n.cerca], x, y);
  n.nariz = n.arriba;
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

/** A light more in a row. */
export function prenderLuz(n: Nave): void {
  n.impulso = Math.min(1, n.impulso + 1 / LUCES_PARA_TODO);
  n.sinLuz = 0;
}

/** How far ahead on the way the arrows are helped to go, in lights, and how much of the way there. */
const AYUDA = { luces: 1.7, cuanto: 0.45 } as const;

/**
 * The arrows only know eight directions and the way is a curve. When what they ask is more or less
 * where the way goes, it leans to it: flying is choosing the curve and not fighting with the steps.
 * Going anywhere else, they ask what they ask.
 */
export function conElCamino(mando: Mando, n: Nave, camino: readonly Punto[]): Mando {
  const suelto = 1 - apego(n.altura);
  if (!suelto) return mando;
  const { avance, lejos } = enElCamino(camino, n.x, n.y);
  const i = Math.min(camino.length - 1, avance + AYUDA.luces);
  const a = camino[Math.floor(i)];
  const b = camino[Math.ceil(i)];
  const t = i - Math.floor(i);
  const x = a.x + (b.x - a.x) * t - n.x;
  const y = a.y + (b.y - a.y) * t - n.y;
  const pide = Math.atan2(mando.y, mando.x);
  const falta = vuelta(Math.atan2(y, x) - n.arriba - pide);
  const deAcuerdo = 1 - suavizar(Math.abs(falta), 0.8, 1.35);
  const cerca = 1 - suavizar(lejos, 380, 760);
  const va = pide + falta * AYUDA.cuanto * suelto * deAcuerdo * cerca;
  const fuerza = Math.hypot(mando.x, mando.y);
  return { x: Math.cos(va) * fuerza, y: Math.sin(va) * fuerza };
}

/** What is left to turn. Half a turn goes by above, or by where it was already turning. */
function loQueFalta(n: Nave, hacia: number): number {
  const falta = vuelta(hacia - n.nariz);
  if (Math.abs(falta) < 2.5) return falta;
  const porArriba = Math.cos(n.nariz - n.arriba) >= 0 ? -1 : 1;
  const lado = Math.abs(n.dobla) > 1 ? Math.sign(n.dobla) : porArriba;
  return Math.sign(falta) === lado ? falta : falta + lado * 2 * Math.PI;
}

/** The nose toward an angle, no faster than it can at that speed. */
function timonear(n: Nave, hacia: number, rapidez: number, dt: number): number {
  const falta = loQueFalta(n, hacia);
  const ritmo = Math.min(1, Math.hypot(n.vx, n.vy) / VELOCIDAD_DE_CRUCERO);
  const tope = TIMON.lenta + (TIMON.crucero - TIMON.lenta) * ritmo;
  n.dobla += (limitar(falta * rapidez, -tope, tope) - n.dobla) * parte(dt, TIMON.tarda);
  n.nariz += n.dobla * dt;
  return falta;
}

/** The nose, the engine and the slide of one frame. Returns how much it moves. */
function navegar(
  n: Nave,
  pide: Punto,
  tope: number,
  viento: Punto,
  posa: boolean,
  dt: number,
): Punto {
  const fuerza = Math.min(1, Math.hypot(pide.x, pide.y));
  const vuela = fuerza > 0 && !posa;
  const derecha = Math.cos(n.nariz - n.arriba) >= 0;
  const hacia = vuela ? Math.atan2(pide.y, pide.x) : n.arriba + (derecha ? 0 : Math.PI);
  const pasos = Math.max(1, Math.ceil(dt / PASO_S - 1e-6));
  const h = dt / pasos;
  let x = 0;
  let y = 0;
  for (let i = 0; i < pasos; i++) {
    const falta = timonear(n, hacia, vuela ? TIMON.rapidez : TIMON.nivela, h);
    const vx = n.vx - viento.x;
    const vy = n.vy - viento.y;
    if (vuela) {
      const nx = Math.cos(n.nariz);
      const ny = Math.sin(n.nariz);
      const adelante = vx * nx + vy * ny;
      const quiere = tope * fuerza * Math.max(MOTOR_DE_ESPALDAS, Math.cos(falta));
      const sigue = quiere + (adelante - quiere) * (1 - parte(h, RESPONDE_S));
      const derrapa = 1 - parte(h, DERRAPA_S);
      n.vx = viento.x + nx * sigue + (vx - nx * adelante) * derrapa;
      n.vy = viento.y + ny * sigue + (vy - ny * adelante) * derrapa;
    } else {
      const llega = parte(h, posa ? SE_POSA_S : FLOTA_S);
      n.vx += ((posa ? pide.x * tope : 0) - vx) * llega;
      n.vy += ((posa ? pide.y * tope : 0) - vy) * llega;
    }
    x += n.vx * h;
    y += n.vy * h;
  }
  return { x, y };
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
    (1 + EMPUJE_DE_LAS_LUCES * n.impulso) *
    (1 - FRENO_DE_LA_PESA * n.lastre);
  const pide = { x: mando.x * cos - mando.y * sin, y: mando.x * sin + mando.y * cos };
  let viento: Punto = SIN_MANDO;
  if (pegada < 1) {
    const { x, y, lejos } = enElCamino(mundo.camino, n.x, n.y);
    const k =
      ((1 - pegada) * tope * suavizar(lejos, VIENTO.desde, VIENTO.hasta)) / Math.max(lejos, 1);
    viento = { x: (x - n.x) * k, y: (y - n.y) * k };
  }
  const mueve = navegar(n, pide, tope, viento, mando.posa === true, dt);

  const corre = mueve.y * ux - mueve.x * uy;
  let sube = mueve.x * ux + mueve.y * uy;
  const aire = n.altura - ALTURA_MINIMA;
  const baja = -aire * parte(dt, 1 / FRENO_DEL_SUELO);
  if (sube < baja) {
    sube = baja;
    // What the ground stopped is not speed anymore.
    const deMas = Math.min(0, n.vx * ux + n.vy * uy + aire * FRENO_DEL_SUELO);
    n.vx -= deMas * ux;
    n.vy -= deMas * uy;
  }

  // Flying low the way goes around the planet; out in space, straight.
  const antes = Math.atan2(ux, -uy);
  const redondo = antes + corre / (r + sube / 2);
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
  n.nariz += giro;
  // Out in space up is the world's: both planets are reached from above.
  const falta = vuelta(vuelta(ahora) * pegada - n.arriba);
  n.arriba += limitar(falta * parte(dt, 0.28), -GIRO_TOPE * dt, GIRO_TOPE * dt);

  n.sinLuz += dt;
  if (n.sinLuz > AGUANTA_SIN_LUZ_S) n.impulso *= 1 - parte(dt, SE_VA_EL_EMPUJE_S);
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

/** How a ship is drawn: it only shows where it goes, it does not change it. */
export interface Porte {
  /** Where the nose points on the screen, in radians from the right, clockwise. */
  angulo: number;
  /** 1 with the nose to the right and −1 to the left: in between it is rolling over. */
  lado: number;
  haciaDonde: 1 | -1;
  /** How much it leans into the turn, from 0 to 1. */
  inclina: number;
  /** The flame: 0 floating, 1 at full. */
  motor: number;
}

export const PORTE_QUIETO: Readonly<Porte> = {
  angulo: 0,
  lado: 1,
  haciaDonde: 1,
  inclina: 0,
  motor: 0,
};

/** What it takes to roll over, and how much of its height is left at the most of a lean. */
const RUEDA_S = 0.2;
/** Rolling over it is never seen thinner than this: it is a ship, not a piece of paper. */
const LO_MAS_FINA = 0.42;
const DE_CANTO = 0.24;
/** Turning this fast, it leans all it can. */
const DOBLA_MUCHO = 3.4;
/** Next to the ground the nose never points at it. */
const RASANTE = { abajo: 0.16, desde: 70, hasta: 330 } as const;

/** One step of how a ship is drawn: its nose at `angulo`, turning at `dobla`. */
export function acomodar(
  p: Porte,
  angulo: number,
  dobla: number,
  altura: number,
  motor: number,
  dt: number,
): void {
  const x = Math.cos(angulo);
  // Straight up or down it keeps the side it had.
  if (Math.abs(x) > 0.2) p.haciaDonde = x > 0 ? 1 : -1;
  const tope =
    RASANTE.abajo + (Math.PI / 2 - RASANTE.abajo) * suavizar(altura, RASANTE.desde, RASANTE.hasta);
  const baja = Math.asin(limitar(Math.sin(angulo), -1, 1));
  p.angulo = baja > tope ? (x >= 0 ? tope : Math.PI - tope) : angulo;
  p.lado = limitar(p.lado + (p.haciaDonde * 2 * dt) / RUEDA_S, -1, 1);
  p.inclina += (Math.min(1, Math.abs(dobla) / DOBLA_MUCHO) - p.inclina) * parte(dt, 0.09);
  p.motor += (motor - p.motor) * parte(dt, 0.07);
}

/** The `transform` of a ship, from where its nose is. */
export function dibujoDe(p: Porte): string {
  const alto = p.lado * (1 - DE_CANTO * p.inclina);
  const seVe = Math.abs(alto) < LO_MAS_FINA ? (alto < 0 ? -LO_MAS_FINA : LO_MAS_FINA) : alto;
  return `rotate(${vuelta(p.angulo).toFixed(4)}rad) scaleY(${seVe.toFixed(3)})`;
}

/** Where the captain went by, from the last point to the first. */
export type Estela = Punto[];

const PASO_DE_LA_ESTELA = 14;
const LARGO_DE_LA_ESTELA = 32;

/** The trail of somebody who has been flying level for a while. */
export function estelaDe(n: Nave, planeta: Planeta): Estela {
  const angulo = anguloSobre(planeta, n.x, n.y);
  return Array.from({ length: LARGO_DE_LA_ESTELA }, (_, i) =>
    sobre(planeta, angulo - (i * PASO_DE_LA_ESTELA) / (planeta.radio + n.altura), n.altura),
  );
}

export function dejarEstela(estela: Estela, { x, y }: Punto): void {
  const [ultimo] = estela;
  if (Math.hypot(x - ultimo.x, y - ultimo.y) < PASO_DE_LA_ESTELA) return;
  estela.unshift({ x, y });
  estela.length = Math.min(estela.length, LARGO_DE_LA_ESTELA);
}

/** The point of the trail this far behind the captain, and where whoever goes by there is heading. */
export function enLaEstela(
  estela: Estela,
  n: Punto,
  atras: number,
): Punto & { readonly hacia: number } {
  let desde: Punto = n;
  let queda = atras;
  for (const p of estela) {
    const largo = Math.hypot(desde.x - p.x, desde.y - p.y);
    if (largo > 0.5 && largo >= queda) {
      const t = queda / largo;
      return {
        x: desde.x + (p.x - desde.x) * t,
        y: desde.y + (p.y - desde.y) * t,
        hacia: Math.atan2(desde.y - p.y, desde.x - p.x),
      };
    }
    queda -= largo;
    desde = p;
  }
  const [antes, ultimo] = estela.slice(-2);
  return { ...ultimo, hacia: Math.atan2(antes.y - ultimo.y, antes.x - ultimo.x) };
}
