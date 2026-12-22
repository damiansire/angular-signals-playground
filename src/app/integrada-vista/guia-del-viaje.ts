import type { GuionDeLaPagina, MomentoDeLaPagina } from './guion-del-viaje';

/**
 * What a page asks to touch next, as a selector inside it: `undefined` until the page has loaded and
 * says so, `null` once nothing is left. Reading "not loaded yet" as "nothing left" made Angie talk
 * about what to look at over an empty sheet on a slow connection.
 */
export type ObjetivoDeLaPagina = string | null | undefined;

/**
 * Angie guides each page of the journey (J9, ADR 0043): the page talks on its own, following what
 * the player does. This decides what is said next; the sheet says it, times it and moves the hand.
 *
 * - `termino`: the line on screen was said (its voice, or the time it takes to read it), and the
 *   page it talks about is there.
 * - `toco-todo`: the page has nothing left to point at: everything it asked for was touched.
 * - `toco-el-desafio`: the player went to the challenge.
 * - `resolvio`: the challenge turned healthy.
 * - `toco-a-angie`: the player tapped Angie, who repeats her last line.
 */
export type EventoDeLaGuia =
  'termino' | 'toco-todo' | 'toco-el-desafio' | 'resolvio' | 'toco-a-angie';

export interface EstadoDeLaGuia {
  /** The last moment said on this page; `null` before the first. */
  readonly momento: MomentoDeLaPagina | null;
  /** The last line Angie said here, the one a tap repeats. */
  readonly ultimaDeAngie: MomentoDeLaPagina | null;
  readonly objetivo: ObjetivoDeLaPagina;
  /** Every moment already said here: the challenge is brought up once, even if Angie repeats. */
  readonly dichos: ReadonlySet<MomentoDeLaPagina>;
}

/** Before the challenge: what Angie says next is still about the demo. */
const ANTES_DEL_DESAFIO: ReadonlySet<MomentoDeLaPagina | null> = new Set([
  'llegada',
  'toca',
  'mira',
]);

/**
 * What to say after `evento`, or `null` to keep quiet. A page without Angie's lines only has its
 * arrival and its solved line, as before J9.
 */
export function siguienteDeLaGuia(
  guion: GuionDeLaPagina,
  estado: EstadoDeLaGuia,
  evento: EventoDeLaGuia,
): MomentoDeLaPagina | null {
  const { momento } = estado;
  if (evento === 'resolvio') return momento === 'resuelta' ? null : 'resuelta';
  if (!guion.toca) return null;
  const desafio = guion.desafio && !estado.dichos.has('desafio') ? 'desafio' : null;
  // Touched before Angie asked: she skips straight to what to look at. Nothing to say without a page.
  const despuesDeLlegar = (): MomentoDeLaPagina | null =>
    estado.objetivo === undefined ? null : estado.objetivo === null ? 'mira' : 'toca';
  switch (evento) {
    case 'termino':
      if (momento === 'llegada') return despuesDeLlegar();
      if (momento === 'mira') return desafio;
      return null;
    case 'toco-todo':
      return momento === 'toca' ? 'mira' : null;
    case 'toco-el-desafio':
      return ANTES_DEL_DESAFIO.has(momento) ? desafio : null;
    case 'toco-a-angie':
      if (momento === null || momento === 'llegada') return despuesDeLlegar();
      return estado.ultimaDeAngie;
  }
}

/** The hand points at what is left to touch only while Angie is asking for it. */
export function manoALaVista(
  momento: MomentoDeLaPagina | null,
  objetivo: ObjetivoDeLaPagina,
): boolean {
  return momento === 'toca' && !!objetivo;
}
