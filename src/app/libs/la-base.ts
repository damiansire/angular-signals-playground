/**
 * The crew's base (ADR 0045): the planet where Remache fell. Each chapter raises a building there, with
 * a part per challenge, and leaving for the next chapter's planet costs coins. Only the numbers live
 * here; what is on the ground is derived from the challenges solved.
 */

export interface Obra {
  readonly id: 'tesoreria' | 'mercado' | 'baliza';
  /** The chapter's position in the journey, the one the ids of the saved game use. */
  readonly concepto: number;
  /** One per page of the chapter. */
  readonly partes: number;
}

/** Only the buildings already drawn: a chapter without one closes as before, and its trip is free. */
export const OBRAS: readonly Obra[] = [
  { id: 'tesoreria', concepto: 0, partes: 7 },
  { id: 'mercado', concepto: 1, partes: 3 },
  { id: 'baliza', concepto: 2, partes: 3 },
];

/** What it costs to leave for a chapter's planet, by the number of that chapter. */
const PASAJES: Readonly<Record<number, number>> = { 2: 3, 3: 4, 4: 4 };

export function obraDe(concepto: number): Obra | null {
  return OBRAS.find((o) => o.concepto === concepto) ?? null;
}

/** Which parts of a building stand. A challenge that was skipped leaves its part dotted. */
export function partesEnPie(obra: Obra, establecidos: readonly string[]): readonly boolean[] {
  return Array.from({ length: obra.partes }, (_, i) =>
    establecidos.includes(`${obra.concepto}/${i}`),
  );
}

export function estaTerminada(obra: Obra, establecidos: readonly string[]): boolean {
  return partesEnPie(obra, establecidos).every(Boolean);
}

/** For the trips and for building by hand (ADR 0048); the coin of each challenge is the workshop's. */
const PAGA_POR_PARTE = 2;

/** A finished building pays again for its parts: the neighbours already use it. */
export function pagoDeLasObras(establecidos: readonly string[]): number {
  return OBRAS.reduce(
    (n, o) => n + (estaTerminada(o, establecidos) ? o.partes * PAGA_POR_PARTE : 0),
    0,
  );
}

export function pasajeA(capitulo: number): number {
  return PASAJES[capitulo] ?? 0;
}

export function costoDeLosViajes(viajes: readonly number[]): number {
  return viajes.reduce((n, capitulo) => n + pasajeA(capitulo), 0);
}

/** The trips paid, read from storage: only the ones that cost something, each once. */
export function leerViajes(dato: unknown): readonly number[] {
  const viajes = new Set<number>();
  for (const n of Array.isArray(dato) ? (dato as unknown[]) : [])
    if (typeof n === 'number' && pasajeA(n) > 0) viajes.add(n);
  return [...viajes].sort((a, b) => a - b);
}
