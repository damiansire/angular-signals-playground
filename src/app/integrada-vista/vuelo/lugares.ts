/**
 * What stands on the planet each trip arrives at (docs/historia/propuesta-el-planeta-base.md): the
 * neighbour has more stranded ones, and the fuel; the coral planet, corals and the beacons.
 */
export type Cosa =
  'platillo' | 'capsula' | 'cohete' | 'combustible' | 'rama' | 'abanico' | 'tubos' | 'baliza';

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

export function lugarDe(destino: number): Lugar {
  return destino === 3 ? CORAL : VECINO;
}
