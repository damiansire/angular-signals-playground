/**
 * The English build's voice index: `angular.json` swaps it in for `voces-grabadas.ts` in the `en`
 * configuration, so each build only carries the voices of its own language (docs/version-en-ingles.md).
 *
 * Empty until the English voices are recorded with `scripts/voces.mjs`: meanwhile every line falls
 * back to the blips (or stays quiet, on the journey), and each clock times it from its words.
 */
export interface VozGrabada {
  /** Relative to the `<base href>`, so it works the same locally and on GitHub Pages. */
  readonly archivo: string;
  readonly ms: number;
}

export const VOCES_GRABADAS: Readonly<Record<string, VozGrabada>> = {};
