// Regenerates public/tarjeta-musica.jpg, the social card of /music: Angie at her round window while it
// snows, dressed for Christmas, at 1200x630 and without the controls (Damian, 2026-12-21). It has no
// words, so the English pages use it too.
//
//   node docs/tarjeta-social/capturar-musica.mjs [url] [salida.png]
//
// Then convert the PNG to JPEG (quality 90) into public/tarjeta-musica.jpg.
import { abrir, dormir } from './navegador.mjs';

// `?nieva` opens with snow and `?navidad` brings the Christmas dress whatever the date: without it
// the card would change with the month it was captured in.
const url =
  process.argv[2] || 'https://damiansire.github.io/angular-signals-adventure/music?nieva&navidad';
const salida = process.argv[3] || 'tarjeta-musica.png';

const pagina = await abrir(url, 9334);
try {
  // The screen goes to her window once she gets there; it takes a few seconds, and then it opens.
  let enLaVentana = false;
  for (let i = 0; i < 40 && !enLaVentana; i++) {
    await dormir(500);
    enLaVentana = await pagina.evaluar(`!!document.querySelector('app-ventana-con-lluvia')`);
  }
  if (!enLaVentana) throw new Error('Angie never got to her window.');
  // At the window she sips and looks at the rain, and every other time lifts her eyes to whoever is
  // looking (ventana-con-lluvia.component.ts): the first time she does is ~12 s in.
  await dormir(14000);
  await pagina.ocultar(
    '.pl__volver, .pl__barra, .pl__clima, app-pedidos-de-angie, .pl__credito, app-estrella-de-angie',
  );
  await dormir(300);
  await pagina.capturar(salida);
} finally {
  pagina.cerrar();
}
