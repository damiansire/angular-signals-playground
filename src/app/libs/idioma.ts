/**
 * The two versions of the app, each compiled apart (docs/version-en-ingles.md): Spanish at the root,
 * English under en/. Choosing the language is a plain link from one to the other, at the same address.
 */
export type Idioma = 'es' | 'en';

/** Where the English version lives, under the Spanish root. Keep it in step with `angular.json`. */
const CARPETA_EN = 'en/';

/**
 * Until its texts are translated the English version is not offered to whoever plays: the link shows
 * only while developing. Flip it when English is ready.
 */
export const INGLES_A_LA_VISTA = false;

/** The language a build was compiled for, from its locale (`LOCALE_ID`): anything else is Spanish. */
export function idiomaDe(locale: string): Idioma {
  return locale.toLowerCase().startsWith('en') ? 'en' : 'es';
}

/** The other version, by its own name, the way whoever reads it would look for it. */
export const OTRO_IDIOMA: Readonly<
  Record<Idioma, { readonly idioma: Idioma; readonly nombre: string }>
> = {
  es: { idioma: 'en', nombre: 'English' },
  en: { idioma: 'es', nombre: 'Español' },
};

/**
 * The same address in the other version. `base` is this build's `<base href>` made absolute
 * (`document.baseURI`): the Spanish root, or its en/ folder.
 */
export function enLaOtraVersion(base: string, aca: string, idioma: Idioma): string {
  const ruta = aca.startsWith(base) ? aca.slice(base.length) : '';
  const raiz = idioma === 'en' ? base.slice(0, base.length - CARPETA_EN.length) : base;
  return idioma === 'en' ? raiz + ruta : raiz + CARPETA_EN + ruta;
}
