// Writes a real index.html for each address that gets shared besides the root, with its own preview
// card. On GitHub Pages a deep link like /music is served by 404.html with a 404 status, and link
// previews (WhatsApp, Facebook, LinkedIn, Slack, X) are not built for a 404 page. Crawlers do not
// run the app either, so the card has to be in the HTML that the server sends.
//
//   node scripts/paginas-compartibles.mjs [build folder]   (writes music.html, planeta.html and jugar.html)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SITIO = 'https://damiansire.github.io/angular-signals-playground/';

const MUSICA = {
  lang: 'en',
  title: "Angie's Planet · music to code to · Angular Signals",
  description:
    'Music to code to: Angie strolls around her little planet, tends her rose and her garden, eats, naps and listens to music while you work. Free, in the browser.',
  url: `${SITIO}music`,
  imagen: `${SITIO}tarjeta-musica.jpg`,
  alt: 'Angie, a pink gem in a Santa hat, waves in front of her pink-roofed house on her little green planet, next to a rose under a glass dome, with the sun in the sky.',
  locale: 'en_US',
};

// The link to the adventure: the root offers it next to the music, this one is only the journey.
const JUGAR = {
  lang: 'es',
  title: 'Las aventuras de Angie por el SignalVerso · Angular Signals',
  description:
    'Una introducción interactiva a los Signals de Angular: Angie te espera en la colina y te enseña las reglas de su mundo. signal, computed, effect, linkedSignal y resource, cada uno en una pantalla que tocas y responde. Gratis, en el navegador.',
  url: `${SITIO}jugar`,
  imagen: `${SITIO}tarjeta-social.jpg`,
  alt: 'Las aventuras de Angie por el SignalVerso: Angie, una gema rosa, feliz y con una capa violeta al viento, levanta su lamparita encendida sentada en una piedra en la cima de una colina verde, con el sol al costado.',
  locale: 'es_LA',
};

// /planeta is the old address of /music, and its links are still around: it gets the same card,
// pointing at the new address.
export const PAGINAS = { music: MUSICA, planeta: MUSICA, jugar: JUGAR };

const escapar = (texto) =>
  texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** The root index.html with the card of `pagina`. Throws if a tag it replaces is missing. */
export function conMetadatos(html, pagina) {
  const reemplazos = [
    [/<html lang="[^"]*"/, `<html lang="${pagina.lang}"`],
    [/<title>[^<]*<\/title>/, `<title>${escapar(pagina.title)}</title>`],
    ...[
      ['name', 'description', pagina.description],
      ['property', 'og:title', pagina.title],
      ['property', 'og:description', pagina.description],
      ['property', 'og:url', pagina.url],
      ['property', 'og:image', pagina.imagen],
      ['property', 'og:image:alt', pagina.alt],
      ['property', 'og:locale', pagina.locale],
      ['name', 'twitter:title', pagina.title],
      ['name', 'twitter:description', pagina.description],
      ['name', 'twitter:image', pagina.imagen],
      ['name', 'twitter:image:alt', pagina.alt],
    ].map(([atributo, nombre, valor]) => [
      new RegExp(`<meta\\s+${atributo}="${nombre}"\\s+content="[^"]*"\\s*/?>`),
      `<meta ${atributo}="${nombre}" content="${escapar(valor)}" />`,
    ]),
    [/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${pagina.url}" />`],
  ];
  return reemplazos.reduce((resultado, [patron, nuevo]) => {
    if (!patron.test(resultado)) throw new Error(`index.html has no ${patron}`);
    return resultado.replace(patron, nuevo);
  }, html);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const carpeta = process.argv[2] || 'dist/angular-examples/browser';
  const raiz = readFileSync(join(carpeta, 'index.html'), 'utf8');
  for (const [ruta, pagina] of Object.entries(PAGINAS)) {
    // Pages serves /music from music.html with a 200; a music/index.html would cost a redirect to
    // /music/ first.
    writeFileSync(join(carpeta, `${ruta}.html`), conMetadatos(raiz, pagina));
    console.log(`${ruta}.html: ${pagina.title}`);
  }
}
