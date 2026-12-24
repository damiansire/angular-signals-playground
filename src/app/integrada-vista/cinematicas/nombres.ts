import type { Hablante } from './cinematica-guion';

/** Names on screen: the same ones the prologue's dialogue box uses. */
export const NOMBRES: Readonly<Record<Hablante, string>> = {
  cap: $localize`Capitán`,
  naveA: $localize`Nave A`,
  naveB: $localize`Nave B`,
  nave4: $localize`Exploradora`,
  mascota: 'Angie',
  todos: $localize`Todos`,
  nino: $localize`Niño de la flota`,
  remache: $localize`Remache`,
};
