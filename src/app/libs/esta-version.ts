/**
 * What depends on the language of this build, written at compile time: `angular.json` swaps this file
 * for `esta-version.en.ts` in the English build, so neither build carries the other's values or
 * decides anything while it runs (docs/version-en-ingles.md).
 */
export const ESTA_VERSION = {
  /**
   * Where music, effects and data live, from this build's `<base href>`: both versions share the
   * copy at the Spanish root, so the English one does not download it again under another address.
   */
  recursos: '',
  /** The other version: its name in its own language, and its folder from this `<base href>`. */
  otra: { idioma: 'en', nombre: 'English', carpeta: 'en/' },
  /** Whether the start screen offers the other version (it always does while developing). */
  ofrecerLaOtra: true,
} as const;
