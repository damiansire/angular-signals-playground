/**
 * The pieces of the ships' workshop and what they cost (ADR 0039). A coin is a challenge solved, so
 * what was earned is never stored: it is derived from the saved game, and only what was bought and
 * what each ship wears are kept.
 */

export type Parte = 'estela' | 'calco' | 'antena';
export const PARTES: readonly Parte[] = ['estela', 'calco', 'antena'];

/**
 * Cheap ones first: the first arc's fifteen coins buy a few. All of them together cost what the
 * whole journey pays (`monedas-del-viaje.spec.ts`).
 */
export const PIEZAS = [
  { id: 'estela-burbujas', parte: 'estela', precio: 3 },
  { id: 'estela-aurora', parte: 'estela', precio: 4 },
  { id: 'estela-arcoiris', parte: 'estela', precio: 5 },
  { id: 'calco-rayo', parte: 'calco', precio: 3 },
  { id: 'calco-luna', parte: 'calco', precio: 4 },
  { id: 'calco-papas', parte: 'calco', precio: 5 },
  { id: 'antena-estrella', parte: 'antena', precio: 3 },
  { id: 'antena-plato', parte: 'antena', precio: 4 },
  { id: 'antena-molinete', parte: 'antena', precio: 5 },
] as const satisfies readonly {
  id: `${Parte}-${string}`;
  parte: Parte;
  precio: number;
}[];

export type Pieza = (typeof PIEZAS)[number];
export type IdDePieza = Pieza['id'];

/** What one ship wears: at most one piece per part; a missing part is the factory one. */
export type EquipoDeNave = Readonly<Partial<Record<Parte, IdDePieza>>>;
/** The captain, Ship A and Ship B. The explorer is not here: nobody changes her (ADR 0039). */
export type Equipo = readonly [EquipoDeNave, EquipoDeNave, EquipoDeNave];
export const SIN_PIEZAS: Equipo = [{}, {}, {}];

export function piezaDe(id: unknown): Pieza | null {
  return PIEZAS.find((p) => p.id === id) ?? null;
}

export function costoDe(compradas: readonly IdDePieza[]): number {
  return compradas.reduce((suma, id) => suma + (piezaDe(id)?.precio ?? 0), 0);
}

/**
 * What was bought, read from storage. Anyone can edit it by hand: what is unknown, repeated or not
 * paid for by the coins earned is dropped, so the balance can never go below zero.
 */
export function leerCompradas(dato: unknown, ganadas: number): readonly IdDePieza[] {
  const compradas: IdDePieza[] = [];
  for (const id of Array.isArray(dato) ? (dato as unknown[]) : []) {
    const pieza = piezaDe(id);
    if (!pieza || compradas.includes(pieza.id)) continue;
    if (costoDe(compradas) + pieza.precio <= ganadas) compradas.push(pieza.id);
  }
  return compradas;
}

/** What each ship wears, read from storage: only pieces that were bought, each on its own part. */
export function leerEquipo(dato: unknown, compradas: readonly IdDePieza[]): Equipo {
  const naves = Array.isArray(dato) ? (dato as unknown[]) : [];
  const leerNave = (nave: unknown): EquipoDeNave => {
    const equipo: Partial<Record<Parte, IdDePieza>> = {};
    if (typeof nave !== 'object' || nave === null) return equipo;
    for (const parte of PARTES) {
      const pieza = piezaDe((nave as Record<string, unknown>)[parte]);
      if (pieza?.parte === parte && compradas.includes(pieza.id)) equipo[parte] = pieza.id;
    }
    return equipo;
  };
  return [leerNave(naves[0]), leerNave(naves[1]), leerNave(naves[2])];
}
