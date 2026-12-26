/**
 * What the player builds on the base by hand, and what it costs (ADR 0048). Only what the hand wrote is
 * here: the water, the bridges, the stilts and which plant grows come out of it (`suelo-de-la-base.ts`).
 * The coins are not here either: the balance is derived from what stands, so taking it down pays it back.
 *
 * This goes in the initial bundle with the saved game: what only the screen needs stays out.
 */

/** The ground is a ring of heights, three per degree, clockwise from the treasury. */
export const MUESTRAS = 1080;
/** How far down and up the hand can take it, in units of the base's drawing. */
export const HONDO = -72;
export const ALTO = 190;

/** What the challenges raise, Remache and the flag: the ground there stays as it is. In samples. */
export const ZONA_DE_LAS_OBRAS = { desde: -105, hasta: 150 } as const;

/** What one sample of the ground measures: the radius of the base is 900. */
export const PASO = (2 * Math.PI * 900) / MUESTRAS;

export const ESTILOS = ['gema', 'hongo', 'taller'] as const;
export type Estilo = (typeof ESTILOS)[number];

export interface Casa {
  /** The sample its middle stands on. No two houses share it, so it also says which one it is. */
  readonly c: number;
  /** In units, wall to wall. */
  readonly ancho: number;
  readonly pisos: number;
  readonly estilo: Estilo;
}
export const ANCHO_DE_CASA = { minimo: 92, maximo: 330 } as const;
export const PISOS_TOPE = 6;
/** What is left between two houses, wall to wall. */
const ENTRE_CASAS = 14;

export interface Construido {
  /** How much each sample was raised or dug, in whole units; empty while nobody touched the ground. */
  readonly terreno: readonly number[];
  /** The samples with a stone of the path on them, in order. */
  readonly camino: readonly number[];
  readonly casas: readonly Casa[];
  /** The samples where a seed fell, in order. */
  readonly semillas: readonly number[];
}

export const SIN_CONSTRUIR: Construido = { terreno: [], camino: [], casas: [], semillas: [] };

/** A coin for each of these: a house, each of its floors, so many steps, so many seeds, so much ground. */
const PRECIOS = { casa: 1, piso: 1, pasos: 30, semillas: 5, tierra: 1100 } as const;

export function costoDeLoConstruido({ terreno, camino, casas, semillas }: Construido): number {
  const movida = terreno.reduce((n, h) => n + Math.abs(h), 0);
  return (
    casas.reduce((n, c) => n + PRECIOS.casa + c.pisos * PRECIOS.piso, 0) +
    Math.ceil(camino.length / PRECIOS.pasos) +
    Math.ceil(semillas.length / PRECIOS.semillas) +
    Math.round(movida / PRECIOS.tierra)
  );
}

/** The same sample, counted from 0 to the last one. */
export function enElAnillo(i: number): number {
  return ((i % MUESTRAS) + MUESTRAS) % MUESTRAS;
}

/** The short way from `b` to `a`, in samples. */
export function distancia(a: number, b: number): number {
  return enElAnillo(a - b + MUESTRAS / 2) - MUESTRAS / 2;
}

/** Whether a sample, or anything within `media` of it, falls where the buildings go. */
export function tocaLasObras(i: number, media = 0): boolean {
  const { desde, hasta } = ZONA_DE_LAS_OBRAS;
  return enElAnillo(i - desde + media) <= hasta - desde + 2 * media;
}

/** Whether a house fits there: off the buildings and off the houses that are already up. */
export function cabe(casa: Pick<Casa, 'c' | 'ancho'>, casas: readonly Casa[]): boolean {
  return (
    !tocaLasObras(casa.c, casa.ancho / 2 / PASO) &&
    casas.every(
      (o) => Math.abs(distancia(o.c, casa.c)) * PASO > (o.ancho + casa.ancho) / 2 + ENTRE_CASAS,
    )
  );
}

/**
 * What was built, read from storage. Anyone can edit it by hand, and a building can come later to where
 * something stands: what does not fit is dropped, and so is what the coins do not pay for. Dropping
 * something gives its coins back.
 */
export function leerConstruido(dato: unknown, monedas: number): Construido {
  if (typeof dato !== 'object' || dato === null) return SIN_CONSTRUIR;
  const d = dato as Record<keyof Construido, unknown>;
  const partes: readonly Partial<Construido>[] = [
    { terreno: leerTerreno(d.terreno) },
    { camino: leerMuestras(d.camino) },
    { casas: leerCasas(d.casas) },
    { semillas: leerMuestras(d.semillas) },
  ];
  return partes.reduce<Construido>((ya, parte) => {
    const con = { ...ya, ...parte };
    return costoDeLoConstruido(con) <= monedas ? con : ya;
  }, SIN_CONSTRUIR);
}

function leerTerreno(dato: unknown): readonly number[] {
  if (!Array.isArray(dato) || dato.length !== MUESTRAS) return [];
  const terreno = (dato as unknown[]).map((h, i) =>
    typeof h === 'number' && Number.isInteger(h) && !tocaLasObras(i)
      ? Math.max(HONDO, Math.min(ALTO, h))
      : 0,
  );
  return terreno.some((h) => h !== 0) ? terreno : [];
}

function leerMuestras(dato: unknown): readonly number[] {
  const validas = new Set<number>();
  for (const i of Array.isArray(dato) ? (dato as unknown[]) : [])
    if (esMuestra(i) && !tocaLasObras(i)) validas.add(i);
  return [...validas].sort((a, b) => a - b);
}

function leerCasas(dato: unknown): readonly Casa[] {
  const casas: Casa[] = [];
  for (const leida of Array.isArray(dato) ? (dato as unknown[]) : []) {
    if (typeof leida !== 'object' || leida === null) continue;
    const { c, ancho, pisos, estilo } = leida as Record<keyof Casa, unknown>;
    if (!esMuestra(c) || !entre(ancho, ANCHO_DE_CASA.minimo, ANCHO_DE_CASA.maximo)) continue;
    if (!entre(pisos, 1, PISOS_TOPE)) continue;
    const suyo = ESTILOS.find((e) => e === estilo);
    if (suyo && cabe({ c, ancho }, casas)) casas.push({ c, ancho, pisos, estilo: suyo });
  }
  return casas;
}

function entre(v: unknown, desde: number, hasta: number): v is number {
  return Number.isInteger(v) && (v as number) >= desde && (v as number) <= hasta;
}

function esMuestra(v: unknown): v is number {
  return entre(v, 0, MUESTRAS - 1);
}
