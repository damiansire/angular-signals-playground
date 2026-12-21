// Regenera public/tarjeta-inicio.jpg, la tarjeta social de la raíz: el planeta de la elección, con
// Angie preguntando qué hacemos hoy y el menú (Nueva partida, Escuchar música) a 1200x630. Sin
// partida guardada, como lo ve quien recibe el link.
//
//   node docs/tarjeta-social/capturar-inicio.mjs [url] [salida.png]
//
// Después, pasar el PNG a JPEG (calidad 90) en public/tarjeta-inicio.jpg.
import { abrir, dormir } from './navegador.mjs';

const url = process.argv[2] || 'https://damiansire.github.io/angular-signals-playground/';
const salida = process.argv[3] || 'tarjeta-inicio.png';

const pagina = await abrir(url, 9335);
try {
  // El globo escribe sus dos frases y el menú entra después.
  await dormir(9000);
  await pagina.ocultar('.aa__parlante');
  await dormir(300);
  // Si el globo no terminó de hablar o el menú no está, la captura sale mal: mejor cortar.
  const estado = await pagina.evaluar(`(() => {
    const host = document.querySelector('app-aviso-auriculares');
    const dicho = host && document.getElementById(host.getAttribute('aria-labelledby'));
    const items = [...document.querySelectorAll('.aa__item')];
    return { dicho: dicho?.textContent.trim() ?? '', items: items.length,
      visibles: items.every((i) => getComputedStyle(i).opacity === '1') };
  })()`);
  if (!estado.dicho.includes('¿Qué hacemos hoy?') || estado.items !== 2 || !estado.visibles) {
    throw new Error(`La elección no está lista: ${JSON.stringify(estado)}`);
  }
  await pagina.capturar(salida);
} finally {
  pagina.cerrar();
}
