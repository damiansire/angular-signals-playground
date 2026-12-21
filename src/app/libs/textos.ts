/**
 * Texts with an element inside (a coin, a key, a highlighted word) without Angular's template i18n,
 * whose runtime would add ~13 kB to the first load of both versions (docs/version-en-ingles.md). The
 * whole sentence is one message, with `HUECO` where each element goes, so the translation can move
 * words around it; the template puts the elements between the parts:
 *
 *   comprar: partes($localize`Comprar ${HUECO}:moneda: ahora`),
 *   {{ textos.comprar[0] }}<app-moneda />{{ textos.comprar[1] }}
 */
export const HUECO = '\u0001';

/** The pieces of a sentence around its `HUECO`s, in order. */
export function partes(texto: string): readonly string[] {
  return texto.split(HUECO);
}
