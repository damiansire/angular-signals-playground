import { azar } from './azar';
import {
  ALTO,
  ANCHO_DE_CASA,
  HONDO,
  MUESTRAS,
  PASO,
  PISOS_TOPE,
  cabe,
  costoDeLoConstruido,
  distancia,
  enElAnillo,
  tocaLasObras,
  type Casa,
  type Construido,
  type Estilo,
} from './lo-construido';
import { limitar } from './muelle';
import { ALTO_DE_PISO, alturaEn, type Terreno } from './suelo-de-la-base';

/**
 * What each tool does when the hand goes over the ground of the base (ADR 0048): from what stood, what
 * stands after it. The price is seen before letting go, so every one of them stops where the coins end
 * (`tope`, the most that everything built can cost) and says what stopped it.
 */

/** The coins, a building of the challenges, or another house. */
export type Freno = 'monedas' | 'obra' | 'casa';
export interface Paso {
  readonly queda: Construido;
  readonly freno: Freno | null;
}

/** A place on the planet: which sample, and how high over the ground as it was found. */
export interface Lugar {
  readonly i: number;
  readonly h: number;
}

/** Every sample the hand went over between two of its positions, by the short way. */
export function trazoEntre(de: number, a: number): readonly number[] {
  const largo = distancia(a, de);
  const pasos = Math.ceil(Math.abs(largo));
  return Array.from({ length: pasos + 1 }, (_, k) =>
    enElAnillo(Math.round(de + (pasos ? (largo * k) / pasos : 0))),
  );
}

/** How far the push of the hand is felt on the ground, and how it fades. In samples. */
const ALCANCE = 34;
const ANCHO_DEL_EMPUJE = 14;
/** The ground comes down to its place before getting to the buildings. */
const LADERA = 16;
/** How finely it looks for the last bit of ground the coins still pay. */
const TANTEOS = 20;

/** How much of the push each sample takes, along everything the hand went over. */
export type Empuje = Float32Array;
export function sinEmpuje(): Empuje {
  return new Float32Array(MUESTRAS);
}
export function empujar(empuje: Empuje, trazo: readonly number[]): Empuje {
  const suma = empuje.slice();
  for (const c of trazo)
    for (let k = -ALCANCE; k <= ALCANCE; k++) {
      const i = enElAnillo(c + k);
      suma[i] = Math.max(suma[i], Math.exp(-((k / ANCHO_DEL_EMPUJE) ** 2)) * loQueCede(i));
    }
  return suma;
}

/** The ground of the buildings does not move, and the one next to them only a little. */
function loQueCede(i: number): number {
  let lejos = 0;
  while (lejos < LADERA && !tocaLasObras(i, lejos)) lejos++;
  const t = lejos / LADERA;
  return t * t * (3 - 2 * t);
}

/**
 * From how the ground was when the hand came down: going back up undoes, going sideways extends. It
 * follows the hand up to where the coins go, and there it stays.
 */
export function moverTierra(antes: Construido, empuje: Empuje, meta: number, tope: number): Paso {
  if (empuje.every((e) => e < 0.05)) return { queda: antes, freno: 'obra' };
  const hasta = limitar(meta, HONDO, ALTO);
  for (let k = TANTEOS; k > 0; k--) {
    const terreno = Array.from(empuje, (e, i) => {
      const h = antes.terreno[i] ?? 0;
      return Math.round(h + (hasta - h) * e * (k / TANTEOS)) || 0;
    });
    const queda = { ...antes, terreno: terreno.some((h) => h !== 0) ? terreno : [] };
    if (costoDeLoConstruido(queda) <= tope) return { queda, freno: k < TANTEOS ? 'monedas' : null };
  }
  return { queda: antes, freno: 'monedas' };
}

/** Half of what the path takes, to each side of the hand. */
const MEDIO_CAMINO = 3;

export function pisarCamino(antes: Construido, trazo: readonly number[], tope: number): Paso {
  const pisado = new Set(antes.camino);
  let queda = antes;
  let freno: Freno | null = null;
  for (const c of trazo) {
    for (let k = -MEDIO_CAMINO; k <= MEDIO_CAMINO; k++) {
      const i = enElAnillo(c + k);
      if (tocaLasObras(i)) freno = 'obra';
      else pisado.add(i);
    }
    if (pisado.size === queda.camino.length) continue;
    const con = { ...antes, camino: enOrden(pisado) };
    if (costoDeLoConstruido(con) > tope) return { queda, freno: 'monedas' };
    queda = con;
  }
  return { queda, freno };
}

/** Two seeds closer than this would grow one on top of the other. */
const ENTRE_SEMILLAS = 2;

export function sembrar(antes: Construido, trazo: readonly number[], tope: number): Paso {
  let queda = antes;
  let freno: Freno | null = null;
  for (const c of trazo) {
    // Off the line a little: in a row they looked like a crop.
    const i = enElAnillo(Math.round(c + (azar(c * 3.1) - 0.5) * 5));
    if (tocaLasObras(i)) {
      freno = 'obra';
      continue;
    }
    if (queda.semillas.some((s) => Math.abs(distancia(s, i)) < ENTRE_SEMILLAS)) continue;
    const con = { ...queda, semillas: enOrden([...queda.semillas, i]) };
    if (costoDeLoConstruido(con) > tope) return { queda, freno: 'monedas' };
    queda = con;
  }
  return { queda, freno };
}

/** From where a floor starts to where the hand has to be for the house to have it. */
const TECHO = 70;

/** The house the hand draws, from one corner to the other. A tap is the smallest one. */
export function planoDeCasa(desde: Lugar, hasta: Lugar, terreno: Terreno, estilo: Estilo): Casa {
  const { minimo, maximo } = ANCHO_DE_CASA;
  const largo = limitar(distancia(hasta.i, desde.i) * PASO, -maximo, maximo);
  const suelo = Math.max(0, alturaEn(terreno, desde.i));
  return {
    c: enElAnillo(Math.round(desde.i + largo / 2 / PASO)),
    ancho: Math.round(Math.max(minimo, Math.abs(largo))),
    pisos: limitar(1 + Math.round((hasta.h - suelo - TECHO) / ALTO_DE_PISO), 1, PISOS_TOPE),
    estilo,
  };
}

export function levantarCasa(antes: Construido, casa: Casa, tope: number): Paso {
  if (!cabe(casa, [])) return { queda: antes, freno: 'obra' };
  if (!cabe(casa, antes.casas)) return { queda: antes, freno: 'casa' };
  return siAlcanza(antes, { ...antes, casas: [...antes.casas, casa] }, tope);
}

export function sumarPiso(antes: Construido, casa: Casa, tope: number): Paso {
  if (casa.pisos >= PISOS_TOPE) return { queda: antes, freno: null };
  const casas = antes.casas.map((o) => (o.c === casa.c ? { ...o, pisos: o.pisos + 1 } : o));
  return siAlcanza(antes, { ...antes, casas }, tope);
}

function siAlcanza(antes: Construido, queda: Construido, tope: number): Paso {
  return costoDeLoConstruido(queda) <= tope
    ? { queda, freno: null }
    : { queda: antes, freno: 'monedas' };
}

/** Half of what the eraser takes, to each side of the hand. */
const MEDIA_GOMA = 4;

export function derribar(antes: Construido, casa: Casa): Construido {
  return { ...antes, casas: antes.casas.filter((o) => o.c !== casa.c) };
}

/** The path and the plants under the hand. */
export function borrar(antes: Construido, trazo: readonly number[]): Construido {
  const cerca = (i: number): boolean => trazo.some((c) => Math.abs(distancia(i, c)) <= MEDIA_GOMA);
  const camino = antes.camino.filter((i) => !cerca(i));
  const semillas = antes.semillas.filter((i) => !cerca(i));
  return camino.length === antes.camino.length && semillas.length === antes.semillas.length
    ? antes
    : { ...antes, camino, semillas };
}

/** A bump this small is what the hand could not reach: it goes with the rest. */
const RESTO = 3;

/** The ground under the hand, back to how it was found. */
export function aplanar(antes: Construido, empuje: Empuje): Construido {
  const terreno = antes.terreno.map((h, i) => {
    const queda = Math.round(h * (1 - empuje[i]));
    return empuje[i] > 0 && Math.abs(queda) <= RESTO ? 0 : queda || 0;
  });
  if (terreno.every((h, i) => h === antes.terreno[i])) return antes;
  return { ...antes, terreno: terreno.some((h) => h !== 0) ? terreno : [] };
}

function enOrden(muestras: Iterable<number>): readonly number[] {
  return [...muestras].sort((a, b) => a - b);
}
