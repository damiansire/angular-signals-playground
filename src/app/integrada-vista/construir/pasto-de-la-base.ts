import { PASO, distancia, enElAnillo, type Construido } from '../../libs/lo-construido';
import { alturaEn, dentroDe, lagosDe } from '../../libs/suelo-de-la-base';
import { FLORES, PASTO } from '../base/base-escena';
import { FLORES_DEL_OTRO_LADO, PASTO_DEL_OTRO_LADO } from '../vuelo/vuelo-mundo';

/** The samples in a degree. */
export const POR_GRADO = 3;

/** Up there it is rock: the grass of the base stays below. */
const HASTA = 80;

/**
 * How high the grass of the base grows at an angle, in degrees, once somebody built there: on what was
 * raised it goes up with the ground, and under the water, a house or the path there is none.
 */
export function dondeCrece({
  terreno,
  camino,
  casas,
}: Construido): (grados: number) => number | null {
  const agua = lagosDe(terreno);
  const pisado = new Set(camino);
  return (grados) => {
    const i = grados * POR_GRADO;
    const h = alturaEn(terreno, i);
    if (h > HASTA || dentroDe(agua, i) || pisado.has(enElAnillo(Math.round(i)))) return null;
    if (casas.some((c) => Math.abs(distancia(i, c.c)) * PASO < c.ancho / 2 + 16)) return null;
    return h;
  };
}

/** A tuft (`d`) or, without it, a flower. */
export interface Mata {
  readonly i: number;
  /** How high the ground is there. */
  readonly h: number;
  readonly color: string;
  readonly d: string | null;
  readonly alto: number;
}

const TODO_EL_PASTO = [
  ...PASTO.map(({ giro, ...m }) => ({ ...m, angulo: giro })),
  ...PASTO_DEL_OTRO_LADO,
];
const TODAS_LAS_FLORES = [
  ...FLORES.map(({ giro, ...f }) => ({ ...f, angulo: giro })),
  ...FLORES_DEL_OTRO_LADO,
];

/** The grass that has already grown all around the base, where what was built leaves it room. */
export function pastoDeLaBase(verde: number, construido: Construido): readonly Mata[] {
  const donde = dondeCrece(construido);
  const de = (angulo: number, resto: Pick<Mata, 'color' | 'd' | 'alto'>): Mata[] => {
    const h = donde(angulo);
    return h === null ? [] : [{ i: angulo * POR_GRADO, h, ...resto }];
  };
  return [
    ...TODO_EL_PASTO.filter((m) => m.desde < verde).flatMap((m) =>
      de(m.angulo, { color: m.clara ? '#7cc08a' : '#3f8f6c', d: m.d, alto: 0 }),
    ),
    ...TODAS_LAS_FLORES.filter((f) => f.desde < verde).flatMap((f) =>
      de(f.angulo, { color: f.color, d: null, alto: f.alto }),
    ),
  ];
}
