import { MUESTRAS, ZONA_DE_LAS_OBRAS } from '../../libs/lo-construido';
import { limitar } from '../../libs/muelle';
import type { Visor } from '../cinematicas/camara';
import { RADIO } from '../base/base-escena';
import { TAU } from './pincel';
import type { Vista } from './vista';

/** The camera over the planet being built: how close it is, from 0 (all of it) to 1, and its turn. */
export interface Encuadre {
  readonly cerca: number;
  /** In radians. */
  readonly giro: number;
}

/** What fits close by, in units: a building with the sky over it, and on a phone two houses. */
const ALTO = 714;
const ANCHO = 520;
/** How far down the screen the ground is, close by. */
const SUELO = 0.62;

function escalas({ ancho, alto }: Visor): { readonly lejos: number; readonly cerca: number } {
  return {
    lejos: Math.min(alto * 0.29, ancho * 0.36) / RADIO,
    cerca: Math.min(alto / ALTO, ancho / ANCHO),
  };
}

export function vistaDe({ cerca, giro }: Encuadre, visor: Visor): Vista {
  const { ancho, alto } = visor;
  const e = escalas(visor);
  const s = e.lejos + (e.cerca - e.lejos) * cerca;
  const desdeCerca = alto * SUELO + RADIO * e.cerca;
  // The ground goes down later than the planet grows: on the way it does not leave the screen.
  const cy = alto * 0.5 + (desdeCerca - alto * 0.5) * cerca ** 1.4;
  return { cx: ancho / 2, cy, s, giro };
}

/** How close it has to be for the planet to be seen at a scale. */
export function cercaPara(s: number, visor: Visor): number {
  const e = escalas(visor);
  return limitar((s - e.lejos) / (e.cerca - e.lejos), 0, 1);
}

/** The turn that leaves a sample on top. */
export function giroHacia(i: number): number {
  return (-i / MUESTRAS) * TAU;
}

/** How much of the half on that side is free ground, and not the one of the buildings. */
const DE_LO_LIBRE = 0.6;

/** The first place they see: free ground, with the last building still beside it to know where it is. */
export function primerLugar(visor: Visor): number {
  const radio = RADIO * escalas(visor).cerca;
  // On a wide screen the ground goes under the lower edge before it gets to the sides.
  const media = Math.min(
    visor.ancho / 2 / radio,
    Math.acos(limitar(1 - (visor.alto * (1 - SUELO)) / radio, -1, 1)),
  );
  return ZONA_DE_LAS_OBRAS.hasta + (media / TAU) * MUESTRAS * DE_LO_LIBRE;
}
