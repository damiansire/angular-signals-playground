/**
 * The two versions of the app, each compiled apart (docs/version-en-ingles.md): Spanish at the root,
 * English under en/. Choosing the language is a plain link from one to the other, at the same address.
 */

/**
 * The same address in the other version. `base` is this build's `<base href>` made absolute
 * (`document.baseURI`), and `carpeta` the other version's folder from it (`ESTA_VERSION.otra`).
 */
export function enLaOtraVersion(base: string, aca: string, carpeta: string): string {
  const ruta = aca.startsWith(base) ? aca.slice(base.length) : '';
  return new URL(carpeta + ruta, base).href;
}
