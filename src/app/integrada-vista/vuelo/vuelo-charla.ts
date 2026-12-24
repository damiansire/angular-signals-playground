import type { Hablante, LineaEnPantalla } from '../cinematicas/cinematica-guion';

/** A line of the chapter's cinematic, said while they fly. */
export interface Turno {
  readonly id: string;
  readonly quien: Hablante;
  readonly txt: string;
  /** How long it stays, in ms: the same as in the cinematic. */
  readonly dura: number;
  /** The silence before the next one. */
  readonly pausa: number;
  /** How much of the way there has to be behind, from 0 to 1. */
  readonly desde: number;
}

/**
 * Each line waits for its place on the way, a little before the one it would have at full speed: who
 * hurries hears them one after the other, and who stops to float is not left behind by the talk.
 */
const ANTES_DE_SU_LUGAR = 0.86;

export function turnosDe(reloj: readonly LineaEnPantalla[]): readonly Turno[] {
  if (!reloj.length) return [];
  const empieza = reloj[0].t0;
  const dura = reloj[reloj.length - 1].t1 - empieza;
  return reloj.map((l, i) => ({
    id: l.id,
    quien: l.quien,
    txt: l.txt,
    dura: l.t1 - l.t0,
    pausa: i + 1 < reloj.length ? reloj[i + 1].t0 - l.t1 : 0,
    desde: ((l.t0 - empieza) / dura) * ANTES_DE_SU_LUGAR,
  }));
}

/** From the first word to the last one, without waits, in ms. */
export function loQueDuraLaCharla(turnos: readonly Turno[]): number {
  return turnos.reduce((ms, t) => ms + t.dura + t.pausa, 0);
}
