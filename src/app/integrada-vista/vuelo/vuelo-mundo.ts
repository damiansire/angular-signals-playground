import { azar } from '../../libs/azar';
import { limitar } from '../../libs/muelle';
import { ANGULOS, RADIO } from '../base/base-escena';
import { mataDePasto, COLORES_DE_FLOR } from '../planeta/pasto';
import {
  sobre,
  suavizar,
  vuelta,
  type Mando,
  type Mundo,
  type Planeta,
  type Punto,
} from './vuelo-fisica';

/**
 * What there is between the base and the next planet: the way, drawn with lights, and where the other
 * planet waits. The trip lasts what its talk lasts, so at full speed every line has its place.
 */

const GRADO = Math.PI / 180;

export const LA_BASE: Planeta = { x: 0, y: RADIO, radio: RADIO };
const RADIO_DEL_DESTINO = 750;

/** One light every so many units of the way. */
export const ENTRE_LUCES = 360;
/** How close the ship has to pass to turn a light on. */
export const ALCANCE_DE_LA_LUZ = 205;

/** What the way covers in a second at full speed, catching most of the lights. */
const DE_CORRIDO = 1250;

export interface Tramo extends Mundo {
  /** The height at which the sky of the base ends: crossing it is leaving. */
  readonly borde: number;
}

/**
 * How steep the way is at each end and in the middle. An upright screen has its room upwards, so there
 * it goes up and comes down as a leap; a wide one crosses.
 */
const PENDIENTES = {
  ancha: { sale: 58, cruza: 12, llega: -56 },
  alta: { sale: 76, cruza: 46, llega: -72 },
} as const;
const CURVA_DE_SALIDA = 1700;
const CURVA_DE_LLEGADA = 2300;
/** The way sways, so holding one direction is not enough to follow it. */
const VAIVEN = { angulo: 27, largo: 3900 } as const;

/** The first light, over the base, and how high over the ground the last one is. */
const PRIMERA_LUZ = 11 * GRADO;
const ULTIMA_LUZ = 170;

/** What is left between two twin planets: over the ground of one, the other one is never the closest. */
const ENTRE_GEMELOS = 420;

/** At which light the way tops its rise number `cresta`. */
export function luzDeLaCresta(cresta: number): number {
  return (VAIVEN.largo * (cresta + 0.5)) / ENTRE_LUCES;
}

/** `gemelos`: the planet they arrive at has another one just like it, and either one is the place. */
export function tramoDe(charlaMs: number, vertical: boolean, gemelos = false): Tramo {
  const largo = Math.max(6000, (charlaMs / 1000) * DE_CORRIDO);
  const cuantas = Math.round(largo / ENTRE_LUCES);
  const { sale, cruza, llega } = PENDIENTES[vertical ? 'alta' : 'ancha'];
  const camino: Punto[] = [sobre(LA_BASE, PRIMERA_LUZ, vertical ? 700 : 380)];
  for (let i = 0; i < cuantas; i++) {
    const s = (i + 0.5) * ENTRE_LUCES;
    const crucero = cruza * (1 - (2 * s) / largo);
    const alSalir = 1 - suavizar(s, 0, CURVA_DE_SALIDA);
    const alLlegar = suavizar(s, largo - CURVA_DE_LLEGADA, largo);
    const vaiven =
      VAIVEN.angulo * Math.sin((2 * Math.PI * s) / VAIVEN.largo) * (1 - alSalir) * (1 - alLlegar);
    const sube =
      (crucero + (sale - crucero) * alSalir + (llega - crucero) * alLlegar + vaiven) * GRADO;
    const antes = camino[i];
    camino.push({
      x: antes.x + Math.cos(sube) * ENTRE_LUCES,
      y: antes.y - Math.sin(sube) * ENTRE_LUCES,
    });
  }
  const fin = camino[cuantas];
  const destino = {
    x: fin.x + 60,
    y: fin.y + ULTIMA_LUZ + RADIO_DEL_DESTINO,
    radio: RADIO_DEL_DESTINO,
  };
  // On the side they come from, so both are in sight all the way.
  const otro = { ...destino, x: destino.x - 2 * RADIO_DEL_DESTINO - ENTRE_GEMELOS };
  return {
    planetas: [LA_BASE, destino, ...(gemelos ? [otro] : [])],
    camino,
    borde: vertical ? 1050 : 640,
  };
}

/** The dashes of the sky's edge, and how many are drawn around where the ship is. */
export const RAYAS_DEL_BORDE = { cada: 2.6 * GRADO, cuantas: 17 } as const;

export interface Matorral {
  /** Where it stands on the ground, in degrees. */
  readonly angulo: number;
  readonly d: string;
  readonly clara: boolean;
  /** How green the base has to be for it to grow, from 0 to 1. */
  readonly desde: number;
}

/** What has no building: the rest of the way around the base, that before was never seen. */
export const PASTO_DEL_OTRO_LADO: readonly Matorral[] = Array.from({ length: 150 }, (_, i) => ({
  angulo: +(54 + (i / 150) * 252 + azar(i + 1300) * 1.4).toFixed(2),
  d: mataDePasto(12 + azar(i + 1500) * 18),
  clara: azar(i + 1700) > 0.55,
  desde: azar(i + 1900),
}));

export const FLORES_DEL_OTRO_LADO = Array.from({ length: 46 }, (_, i) => ({
  angulo: +(54 + azar(i + 2100) * 252).toFixed(2),
  alto: +(16 + azar(i + 2200) * 18).toFixed(1),
  color: COLORES_DE_FLOR[i % COLORES_DE_FLOR.length],
  desde: azar(i + 2300),
}));

/** The craters on the face of the base: the first five are the ones its still drawing has. */
export const CRATERES = [
  { x: -250, y: 150, rx: 46, ry: 10, giro: 0 },
  { x: 250, y: 214, rx: 58, ry: 12, giro: 0 },
  { x: -40, y: 300, rx: 70, ry: 14, giro: 0 },
  { x: -520, y: 330, rx: 60, ry: 12, giro: -24 },
  { x: 560, y: 380, rx: 66, ry: 13, giro: 26 },
  ...[66, 112, 158, 204, 250, 292].map((a, i) => {
    const p = sobre(LA_BASE, a * GRADO, -90 - azar(i + 2400) * 230);
    return { x: +p.x.toFixed(1), y: +p.y.toFixed(1), rx: 44 + (i % 3) * 13, ry: 11, giro: a };
  }),
] as const;

/** And the ones on the face of the other planet, from its center. */
export const CRATERES_DEL_DESTINO = [
  { x: -210, y: -600, rx: 52, ry: 11, giro: -8 },
  { x: 190, y: -560, rx: 64, ry: 13, giro: 6 },
  { x: -20, y: -430, rx: 80, ry: 15, giro: 0 },
  { x: -430, y: -400, rx: 58, ry: 12, giro: -30 },
  { x: 450, y: -350, rx: 66, ry: 13, giro: 34 },
  { x: 250, y: -270, rx: 48, ry: 10, giro: 14 },
  { x: -270, y: -180, rx: 70, ry: 14, giro: -16 },
] as const;

/** Something over a planet, and the room it needs to each side. In radians. */
export type Ocupado = readonly [angulo: number, sitio: number];

/** The closest angle to `a` where nothing needs the room. In radians. */
export function dondePararse(a: number, ocupados: readonly Ocupado[]): number {
  const libre = (b: number): boolean =>
    ocupados.every(([o, sitio]) => Math.abs(vuelta(b - o)) >= sitio);
  for (let i = 0; i <= 180; i++)
    for (const lado of [1, -1]) if (libre(a + lado * i * GRADO)) return a + lado * i * GRADO;
  return a;
}

/** What the three ships take on the ground, in radians, to each side of the captain. */
const SITIO_DE_LAS_NAVES = 10 * GRADO;
/** This close to where they settle, they come down. */
const YA_ESTA = 4 * GRADO;

/** Where to settle: the closest ground to `angulo` with nothing standing on it. */
export function claroMasCerca(angulo: number, cosas: readonly Ocupado[]): number {
  return dondePararse(
    angulo,
    cosas.map(([a, media]): Ocupado => [a, media + SITIO_DE_LAS_NAVES]),
  );
}

/** The hand of nobody: it takes the ship over what stands there and only then down. */
export function pilotoAlClaro(angulo: number, claro: number): Mando {
  const falta = vuelta(claro - angulo);
  if (Math.abs(falta) < YA_ESTA) return { x: 0, y: 0.35, posa: true };
  return { x: limitar(falta / (10 * GRADO), -1, 1), y: -0.1, posa: true };
}

/** Further than this from the captain, in radians, she would not be in sight. */
const NO_SE_VE = 40 * GRADO;

/**
 * Where to wait for the ships: on the ground, or, when what stands there leaves no room close to
 * them, over it.
 */
export function dondeEsperarlos(
  desde: number,
  naves: readonly Ocupado[],
  cosas: readonly Ocupado[],
): { readonly angulo: number; readonly encima: boolean } {
  const angulo = dondePararse(desde, [...naves, ...cosas]);
  if (Math.abs(vuelta(angulo - naves[0][0])) <= NO_SE_VE) return { angulo, encima: false };
  return { angulo: dondePararse(desde, naves), encima: true };
}

/**
 * Where to head now to get to `hasta` without going through a circle: straight there when it is not
 * in between, and if it is, to its side, the closest one that is `aLaVista`.
 */
export function rodear(
  desde: Punto,
  hasta: Punto,
  circulo: Punto & { readonly radio: number },
  aLaVista: (p: Punto) => boolean,
): Punto {
  const dx = hasta.x - desde.x;
  const dy = hasta.y - desde.y;
  const largo = Math.hypot(dx, dy);
  if (largo < 1) return hasta;
  const cx = circulo.x - desde.x;
  const cy = circulo.y - desde.y;
  const aLaPar = limitar((cx * dx + cy * dy) / largo, 0, largo);
  const lejos = Math.hypot(cx - (dx / largo) * aLaPar, cy - (dy / largo) * aLaPar);
  if (lejos >= circulo.radio) return hasta;
  const lado = cx * dy - cy * dx >= 0 ? 1 : -1;
  const por = (s: number): Punto => ({
    x: circulo.x - (dy / largo) * circulo.radio * 1.12 * s,
    y: circulo.y + (dx / largo) * circulo.radio * 1.12 * s,
  });
  const corto = por(lado);
  return aLaVista(corto) ? corto : por(-lado);
}

/** The circle that holds all the points, with `margen` around it. */
export function circuloDe(
  puntos: readonly Punto[],
  margen: number,
): Punto & { readonly radio: number } {
  const xs = puntos.map((p) => p.x);
  const ys = puntos.map((p) => p.y);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  const y = (Math.min(...ys) + Math.max(...ys)) / 2;
  const radio = Math.max(...puntos.map((p) => Math.hypot(p.x - x, p.y - y))) + margen;
  return { x, y, radio };
}

/**
 * `quiere` when it leaves the circle free, and if not, the free point closest to `desde`. What the
 * screen or the ground does not let pass goes through `dondeCabe`, which may push it into the circle.
 */
export function alLado(
  desde: Punto,
  quiere: Punto,
  circulo: Punto & { readonly radio: number },
  dondeCabe: (p: Punto) => Punto,
): Punto {
  const deja = (p: Punto): boolean => Math.hypot(p.x - circulo.x, p.y - circulo.y) >= circulo.radio;
  const firme = dondeCabe(quiere);
  if (deja(firme)) return firme;
  const libres = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    const r = circulo.radio * 1.05;
    return dondeCabe({ x: circulo.x + Math.cos(a) * r, y: circulo.y + Math.sin(a) * r });
  }).filter(deja);
  const lejos = (p: Punto): number => Math.hypot(p.x - desde.x, p.y - desde.y);
  return libres.reduce((mejor, p) => (lejos(p) < lejos(mejor) ? p : mejor), libres[0] ?? firme);
}

/**
 * Splits points into little groups of neighbors, always across the longest side of what they cover.
 * The stars go by groups because each thing that moves apart costs on every frame, whatever its size.
 */
export function enRacimos<T extends Punto>(puntos: readonly T[], tope: number): T[][] {
  if (puntos.length <= tope) return [[...puntos]];
  const largo = (de: (p: T) => number): number => {
    const valores = puntos.map(de);
    return Math.max(...valores) - Math.min(...valores);
  };
  const deX = (p: T): number => p.x;
  const deY = (p: T): number => p.y;
  const de = largo(deX) > largo(deY) ? deX : deY;
  const enOrden = [...puntos].sort((a, b) => de(a) - de(b));
  const mitad = enOrden.length >> 1;
  return [...enRacimos(enOrden.slice(0, mitad), tope), ...enRacimos(enOrden.slice(mitad), tope)];
}

/** Who works in each building comes out to greet when the ship is this close to it. */
const CERCA_DE_UNA_OBRA = { angulo: 8.5 * GRADO, altura: 340 } as const;

/** The building the ship is flying by, if any. */
export function obraCercana(
  angulo: number,
  altura: number,
  obras: readonly (keyof typeof ANGULOS)[],
): keyof typeof ANGULOS | null {
  if (altura > CERCA_DE_UNA_OBRA.altura) return null;
  return (
    obras.find((o) => Math.abs(angulo - ANGULOS[o] * GRADO) < CERCA_DE_UNA_OBRA.angulo) ?? null
  );
}
