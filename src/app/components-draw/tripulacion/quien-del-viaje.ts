import { VOZ_DE_NAVE } from './nave-del-prologo';

/**
 * Who the crew is, without the crew: whoever only needs a name, an index or a colour takes it from
 * here. From `tripulacion.component.ts` it would bring GSAP into the first load.
 */

/** Quién habla en el viaje: las tres naves que entraron en la anomalía. */
export type QuienDelViaje = 'cap' | 'naveA' | 'naveB';

/** Una línea que dice una nave de la tripulación. Sigue las reglas del guion (`libs/guion.ts`). */
export interface LineaDelViaje {
  readonly quien: QuienDelViaje;
  readonly txt: string;
}

export const NAVE_DEL_VIAJE: Record<QuienDelViaje, number> = { cap: 0, naveA: 1, naveB: 2 };

/** El color de cada voz, para el nombre y el borde del retrato en el diálogo. */
export const LUZ_DE: Record<QuienDelViaje, string> = {
  cap: VOZ_DE_NAVE[0],
  naveA: VOZ_DE_NAVE[1],
  naveB: VOZ_DE_NAVE[2],
};
