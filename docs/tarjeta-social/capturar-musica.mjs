// Regenera public/tarjeta-musica.jpg, la tarjeta social de /music: el planeta de Angie a 1200x630,
// sin los controles, con ella frente a su casa.
//
//   node docs/tarjeta-social/capturar-musica.mjs [url] [salida.png]
//
// Después, pasar el PNG a JPEG (calidad 90) en public/tarjeta-musica.jpg.
import { abrir, dormir } from './navegador.mjs';

const url = process.argv[2] || 'https://damiansire.github.io/angular-signals-playground/music';
const salida = process.argv[3] || 'tarjeta-musica.png';

const pagina = await abrir(url, 9334);
try {
  // A los pocos segundos Angie está frente a su casa; después sigue caminando y se va detrás del
  // planeta.
  await dormir(3500);
  await pagina.ocultar('.pl__volver, .pl__clima, .pl__radio');
  await dormir(300);
  // Si Angie no está entera a la vista, la tarjeta no la muestra: mejor cortar.
  const visible = await pagina.evaluar(`(() => {
    const r = document.querySelector('app-mascota-viva')?.getBoundingClientRect();
    return !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
  })()`);
  if (!visible) throw new Error('Angie no está entera a la vista.');
  await pagina.capturar(salida);
} finally {
  pagina.cerrar();
}
