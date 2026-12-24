/**
 * What stands on the planet each trip arrives at (docs/historia/propuesta-el-planeta-base.md): the
 * neighbour has more stranded ones, and the fuel; the coral planet, corals and the beacons; the
 * twin planets, one same thing on each.
 */
export type Cosa =
  | 'platillo'
  | 'capsula'
  | 'cohete'
  | 'combustible'
  | 'rama'
  | 'abanico'
  | 'tubos'
  | 'baliza'
  | 'pesas'
  | 'cartel'
  | 'helados';

export interface LoQueHay {
  readonly cosa: Cosa;
  /** Where it stands, in degrees from the top of its planet. */
  readonly angulo: number;
  /** The line that brings it: before that it is not there. */
  readonly desde?: string;
}

export interface Lugar {
  readonly hay: readonly LoQueHay[];
  /** The line that lights it up. */
  readonly prende: string;
}

/** Half of what each thing takes on the ground, in the units of the drawing. */
export const MEDIA_COSA: Readonly<Record<Cosa, number>> = {
  platillo: 98,
  capsula: 112,
  cohete: 62,
  combustible: 104,
  rama: 76,
  abanico: 78,
  tubos: 62,
  baliza: 34,
  pesas: 104,
  cartel: 58,
  helados: 74,
};

/** The way ends over the top of the planet: this much to each side, in degrees, is theirs to land. */
export const PISTA_LIBRE = 20;

const VECINO: Lugar = {
  prende: 'c2-vecino',
  hay: [
    { cosa: 'cohete', angulo: -52 },
    { cosa: 'platillo', angulo: -33 },
    { cosa: 'combustible', angulo: 34 },
    { cosa: 'capsula', angulo: 55 },
  ],
};

const CORAL: Lugar = {
  prende: 'c3-baliza',
  hay: [
    { cosa: 'abanico', angulo: -58 },
    { cosa: 'tubos', angulo: -44 },
    { cosa: 'rama', angulo: -30 },
    { cosa: 'baliza', angulo: 25 },
    // "And now two sound. The old one did not stop."
    { cosa: 'baliza', angulo: 31.5, desde: 'c3-dos' },
    { cosa: 'abanico', angulo: 43 },
    { cosa: 'rama', angulo: 57 },
  ],
};

const GEMELO: Lugar = {
  prende: 'c4-criterio',
  hay: [
    { cosa: 'pesas', angulo: -57 },
    { cosa: 'cartel', angulo: -36 },
    // "Two chocolate ice creams look identical too."
    { cosa: 'helados', angulo: 41, desde: 'c4-helado' },
    { cosa: 'pesas', angulo: 61 },
  ],
};

const LUGARES: Readonly<Record<number, Lugar>> = { 2: VECINO, 3: CORAL, 4: GEMELO };

export function lugarDe(destino: number): Lugar {
  return LUGARES[destino] ?? VECINO;
}
/** Whether what they arrive at is two planets, one just like the other. */
export function sonGemelos(destino: number): boolean {
  return destino === 4;
}
