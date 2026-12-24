// Writes a real index.html for each address that gets shared besides the root, with its own preview
// card. On GitHub Pages a deep link like /music is served by 404.html with a 404 status, and link
// previews (WhatsApp, Facebook, LinkedIn, Slack, X) are not built for a 404 page. Crawlers do not
// run the app either, so the card has to be in the HTML that the server sends.
//
// The English build lives in en/ (docs/version-en-ingles.md): it gets the same pages, with its own
// texts, and its index.html gets the English card of the root.
//
// Every other address the router answers gets a plain copy of index.html (`rutasConocidas`), so that
// no deep link costs a detour through 404.html.
//
//   node scripts/paginas-compartibles.mjs [build folder]   (writes music.html, planeta.html, play.html
//                                                            and the known routes, and the same in en/)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const SITIO = 'https://damiansire.github.io/angular-signals-adventure/';

const MUSICA = {
  lang: 'en',
  title: "Angie's Planet · music to code to · Angular Signals",
  description:
    'Music to code to: Angie strolls around her little planet, tends her rose and her garden, eats, naps and listens to music while you work. Free, in the browser.',
  url: `${SITIO}music`,
  imagen: `${SITIO}tarjeta-musica.jpg`,
  alt: 'Angie, a pink gem in a Santa hat, holds a mug of hot chocolate at her round window, wreathed for Christmas with a red bow, a little tree behind her and snow falling outside.',
  locale: 'en_US',
};

// The link to the adventure: the root offers it next to the music, this one is only the journey.
const JUGAR = {
  lang: 'es',
  title: 'Las aventuras de Angie por el SignalVerso · Angular Signals',
  description:
    'Una introducción interactiva a los Signals de Angular: Angie te espera en la colina y te enseña las reglas de su mundo. signal, computed, effect, linkedSignal y resource, cada uno en una pantalla que tocas y responde. Gratis, en el navegador.',
  url: `${SITIO}play`,
  imagen: `${SITIO}tarjeta-social.jpg`,
  alt: 'Las aventuras de Angie por el SignalVerso: Angie, una gema rosa, feliz y con una capa violeta al viento, levanta su lamparita encendida sentada en una piedra en la cima de una colina verde, con el sol al costado.',
  locale: 'es_LA',
};

// /planeta is the old address of /music, and its links are still around: it gets the same card,
// pointing at the new address.
export const PAGINAS = { music: MUSICA, planeta: MUSICA, play: JUGAR };

// The English site, in en/. Its cards are illustrations Damian chose on 2026-12-21, with the title in
// English (sources in docs/tarjeta-social/): the root and /play share the adventure's, and /music has
// its own.
const SITIO_EN = `${SITIO}en/`;
const ILUSTRACION_EN =
  "Angie's Adventures Through the SignalVerse: Angie, a pink gem with a backpack, runs happily across green hills holding up a lit bulb, under a pastel sky with signal waves, a radio tower and a floating island.";
const INICIO_EN = {
  lang: 'en',
  title: 'Angular Signals with Angie: an adventure to learn and music to code to',
  description:
    'Angie shows you her planet and asks what we are doing today: an interactive adventure to learn Angular Signals (signal, computed, effect, linkedSignal and resource) or music to code to while she strolls around. Free, in the browser.',
  url: SITIO_EN,
  imagen: `${SITIO}tarjeta-en.jpg`,
  alt: ILUSTRACION_EN,
  locale: 'en_US',
};
const MUSICA_EN = {
  ...MUSICA,
  url: `${SITIO_EN}music`,
  imagen: `${SITIO}tarjeta-musica-en.jpg`,
  alt: "Angie's Adventures, SignalVerse, Music Edition: Angie, a pink gem in a Santa hat and big headphones, sits smiling with her eyes closed on a snowy rock with a mug of hot chocolate, among music notes, string lights, snowy pines, a vinyl record and a guitar.",
};
const JUGAR_EN = {
  lang: 'en',
  title: "Angie's adventures through the SignalVerse · Angular Signals",
  description:
    'An interactive introduction to Angular Signals: Angie waits for you on the hill and teaches you the rules of her world. signal, computed, effect, linkedSignal and resource, each one on a screen that answers when you touch it. Free, in the browser.',
  url: `${SITIO_EN}play`,
  imagen: `${SITIO}tarjeta-en.jpg`,
  alt: ILUSTRACION_EN,
  locale: 'en_US',
};
/** `index` is the English root itself: its index.html is rewritten in place. */
export const PAGINAS_EN = {
  index: INICIO_EN,
  music: MUSICA_EN,
  planeta: MUSICA_EN,
  play: JUGAR_EN,
};

// The site name shows under every link preview (Slack prints it as the source), so it follows the
// language of the page instead of staying as written in src/index.html.
const NOMBRE_DEL_SITIO = {
  es: 'Angular Signals: introducción interactiva',
  en: 'Angular Signals: an interactive introduction',
};

const escapar = (texto) =>
  texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** The root index.html with the card of `pagina`. Throws if a tag it replaces is missing. */
export function conMetadatos(html, pagina) {
  const reemplazos = [
    [/<html lang="[^"]*"/, `<html lang="${pagina.lang}"`],
    [/<title>[^<]*<\/title>/, `<title>${escapar(pagina.title)}</title>`],
    ...[
      ['name', 'description', pagina.description],
      ['property', 'og:site_name', NOMBRE_DEL_SITIO[pagina.lang]],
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

/**
 * The other addresses the router answers (`app.routes.ts`), each with its own index.html copy: a deep
 * link gets a 200 and opens with no detour through 404.html, in either language. Only an unknown
 * address is left to 404.html. A route with a parameter lists its values here.
 */
export async function rutasConocidas() {
  await import('@angular/localize/init');
  const { build } = await import('esbuild');
  const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
  const salida = join(tmpdir(), 'paginas-compartibles', 'cinematicas.mjs');
  await build({
    entryPoints: [join(raiz, 'src/app/integrada-vista/cinematicas/cinematicas-datos.ts')],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    outfile: salida,
    logLevel: 'error',
  });
  const { CINEMATICAS } = await import(`${pathToFileURL(salida).href}?t=${Date.now()}`);
  return [
    'practica/carrito',
    'vuelo/2',
    'vuelo/3',
    'vuelo/4',
    ...CINEMATICAS.map((c) => `cine/${c.capitulo}`),
  ];
}

/** Writes `paginas` next to the index.html of `carpeta`, the index itself included if listed. */
function escribir(carpeta, paginas) {
  const raiz = readFileSync(join(carpeta, 'index.html'), 'utf8');
  for (const [ruta, pagina] of Object.entries(paginas)) {
    // Pages serves /music from music.html with a 200; a music/index.html would cost a redirect to
    // /music/ first.
    writeFileSync(join(carpeta, `${ruta}.html`), conMetadatos(raiz, pagina));
    console.log(`${join(carpeta, ruta)}.html: ${pagina.title}`);
  }
}

/** A plain copy of the index.html of `carpeta` for each known route, as <route>.html. */
function copiar(carpeta, rutas) {
  const indice = readFileSync(join(carpeta, 'index.html'));
  for (const ruta of rutas) {
    mkdirSync(dirname(join(carpeta, ruta)), { recursive: true });
    writeFileSync(join(carpeta, `${ruta}.html`), indice);
  }
  console.log(`${carpeta}: ${rutas.length} routes`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const carpeta = process.argv[2] || 'dist/angular-examples/browser';
  const rutas = await rutasConocidas();
  escribir(carpeta, PAGINAS);
  copiar(carpeta, rutas);
  const ingles = join(carpeta, 'en');
  if (existsSync(join(ingles, 'index.html'))) {
    escribir(ingles, PAGINAS_EN);
    copiar(ingles, rutas);
  }
}
