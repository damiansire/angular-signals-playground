import { azar } from './azar';
import { limitar } from './muelle';
import { MUESTRAS, PASO, distancia, enElAnillo, type Casa } from './lo-construido';

/**
 * What nobody places on the base: it comes out of what the hand wrote (ADR 0048). The water, where the
 * ground goes under its level; the bridge, where the path crosses it; the stilts of a house left in the
 * air, and which plant grows from each seed. Functions without state: the screen makes a `computed()`
 * of each one.
 */

/** Heights along the ring; an empty one is the ground as it was found. */
export type Terreno = ArrayLike<number>;
/** A piece of the ring, both ends included. It may start before 0. */
export interface Trecho {
  readonly a: number;
  readonly b: number;
}

/** What is dug below this fills with water. */
export const NIVEL = -8;
/** The ground has to be this much under the level to be wet, */
const MOJA = 3;
/** and a lake narrower than this is a puddle nobody sees. In samples. */
const LAGO_MINIMO = 6;

export const ALTO_DE_PISO = 54;

export function alturaEn(terreno: Terreno, i: number): number {
  if (!terreno.length) return 0;
  const antes = Math.floor(i);
  const h = terreno[enElAnillo(antes)];
  return h + (terreno[enElAnillo(antes + 1)] - h) * (i - antes);
}

export function dentroDe(trechos: readonly Trecho[], i: number): Trecho | null {
  return trechos.find((t) => enElAnillo(i - t.a) <= t.b - t.a) ?? null;
}

export function mismosTrechos(x: readonly Trecho[], y: readonly Trecho[]): boolean {
  return x.length === y.length && x.every((t, i) => t.a === y[i].a && t.b === y[i].b);
}

/** From shore to shore. The buildings are always dry, so no lake goes across sample 0. */
export function lagosDe(terreno: Terreno): readonly Trecho[] {
  const lagos: Trecho[] = [];
  for (let i = 1; i < terreno.length; i++) {
    if (terreno[i] >= NIVEL - MOJA) continue;
    const a = i - 1;
    while (i < terreno.length && terreno[i] < NIVEL - MOJA) i++;
    if (i - a > LAGO_MINIMO) lagos.push({ a, b: i });
  }
  return lagos;
}

/** How much of a lake the path has to cover for its bridge to appear. */
const CRUZA = 0.6;
const PUENTE_TOPE = MUESTRAS * 0.27;
/** What a bridge rests on each shore. */
const APOYO = 4;

export function puentesDe(camino: readonly number[], lagos: readonly Trecho[]): readonly Trecho[] {
  return lagos
    .filter(({ a, b }) => {
      const pisado = camino.filter((i) => i >= a && i <= b).length;
      return b - a < PUENTE_TOPE && pisado > (b - a) * CRUZA;
    })
    .map(({ a, b }) => ({ a: a - APOYO, b: b + APOYO }));
}

export function alturaDelPuente(puente: Trecho, terreno: Terreno, i: number): number {
  const largo = puente.b - puente.a;
  const t = limitar(distancia(i, puente.a) / largo, 0, 1);
  const a = alturaEn(terreno, puente.a);
  const arco = Math.min(8 + largo * 0.55, 70);
  return a + (alturaEn(terreno, puente.b) - a) * t + arco * 4 * t * (1 - t);
}

export interface Cimiento {
  /** Its house. */
  readonly c: number;
  /** How high its floor is. */
  readonly alto: number;
  /** The stilts, from the middle of the house, and how far down each one goes. */
  readonly pilotes: readonly { readonly x: number; readonly largo: number }[];
}

/** Over the water, a floor stays dry. */
const SOBRE_EL_AGUA = 18;
/** With less air than this under the floor there is nothing to hold. */
const AIRE = 20;

/** A house takes the highest ground under it; where the ground is lower, it needs stilts. */
export function cimientosDe(casas: readonly Casa[], terreno: Terreno): readonly Cimiento[] {
  return casas.map(({ c, ancho }) => {
    const media = Math.floor(ancho / 2 / PASO);
    const bajoLaCasa = Array.from({ length: 2 * media + 1 }, (_, k) =>
      alturaEn(terreno, c + k - media),
    );
    const mojada = bajoLaCasa.some((h) => h < NIVEL - MOJA);
    const alto = Math.max(...bajoLaCasa, mojada ? NIVEL + SOBRE_EL_AGUA : -Infinity);
    const cuantos = Math.max(2, Math.round(ancho / 46));
    const pilotes = Array.from({ length: cuantos + 1 }, (_, j) => {
      const x = (j / cuantos - 0.5) * (ancho - 12);
      return { x, largo: alto - alturaEn(terreno, c + x / PASO) };
    }).filter((p) => p.largo > AIRE);
    return { c, alto, pilotes };
  });
}

export type Planta =
  'arbusto' | 'flor' | 'junco' | 'manzano' | 'nenufar' | 'pasto' | 'piedra' | 'pino' | 'sauce';

export interface Brote {
  readonly i: number;
  /** `null`: under a house or a stone, or it did not take. */
  readonly planta: Planta | null;
}

/** Higher than this it is cold: only pines. */
const EN_LO_ALTO = 80;
/** This close to a shore, what grows there drinks from it. In samples. */
const EN_LA_ORILLA = 9;

/** What grows from a seed is up to where it fell. */
export function plantasDe(
  semillas: readonly number[],
  terreno: Terreno,
  lagos: readonly Trecho[],
  casas: readonly Casa[],
  camino: readonly number[],
): readonly Brote[] {
  const pisado = new Set(camino);
  const brota = (i: number): Planta | null => {
    const suerte = azar(i * 7.3 + 1);
    if (casas.some((c) => Math.abs(distancia(i, c.c)) * PASO < c.ancho / 2 + 6)) return null;
    if (dentroDe(lagos, i)) return suerte < 0.55 ? 'nenufar' : null;
    if (pisado.has(i)) return null;
    if (alturaEn(terreno, i) > EN_LO_ALTO) return suerte < 0.7 ? 'pino' : 'piedra';
    const enLaOrilla = lagos.some(
      ({ a, b }) => Math.min(Math.abs(distancia(i, a)), Math.abs(distancia(i, b))) < EN_LA_ORILLA,
    );
    if (enLaOrilla) return suerte < 0.15 ? 'sauce' : 'junco';
    if (suerte < 0.5) return 'pasto';
    if (suerte < 0.8) return 'flor';
    return suerte < 0.9 ? 'arbusto' : 'manzano';
  };
  return semillas.map((i) => ({ i, planta: brota(i) }));
}

/** Where the ground starts to go up for who flies over it, before a hill. In samples. */
const SE_VE_VENIR = 30;

/**
 * The lowest a ship flies over what was raised: never under the ground, and without its cliffs, that
 * at that speed would be a jolt. It covers each hill from a little before to a little after.
 */
export function sueloParaVolar(terreno: Terreno): Terreno {
  if (!terreno.length) return terreno;
  const ventana = Array.from({ length: 2 * SE_VE_VENIR + 1 }, (_, k) => k - SE_VE_VENIR);
  const encima = Array.from(terreno, (_, i) =>
    Math.max(0, ...ventana.map((k) => terreno[enElAnillo(i + k)])),
  );
  return encima.map(
    (_, i) => ventana.reduce((n, k) => n + encima[enElAnillo(i + k)], 0) / ventana.length,
  );
}
