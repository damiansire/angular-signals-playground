// Regenerates the pictures of the README, captured from the game instead of drawn, so the README
// shows it as it is:
//
//   angie-viaja.webp   the adventure, from choosing it: the planet turns to the night, Angie becomes
//                      light, falls on her hill and the title comes in. It loops.
//   angie-musica.webp  the music, from the choice: the night goes away and she walks to her rose.
//   lore.jpg, cinematica.jpg, pagina.jpg   one scene of each kind of the adventure
//
//   node docs/preview/capturar.mjs [base-url] [only-this-file …]
//
// The default base is the dev server (`npm start`), so a change shows before it is published; the
// lore only opens at a given second there. Uses Playwright's Chromium, the one of the tests. The
// animations also need ffmpeg with libwebp: in the PATH, or FFMPEG=<path>.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const [baseDada = 'http://localhost:4200/', ...solo] = process.argv.slice(2);
const base = baseDada.replace(/\/?$/, '/');
const aca = dirname(fileURLToPath(import.meta.url));
const ffmpeg = process.env.FFMPEG ?? 'ffmpeg';
const TAMANO = { width: 1280, height: 720 };

/** The first screen only listens after 6 s, and a synthetic click does not pass it. */
const AVISO_MS = 6500;
const CUADROS_POR_SEGUNDO = 25;

/**
 * The loops, one for each side of the first screen, in seconds: how much of the choice shows before
 * the click (`antes`) and how long it goes on (`despues`).
 */
const ANIMACIONES = [
  // It ends with the title whole and time to read it.
  { archivo: 'angie-viaja.webp', opcion: 'aventura', antes: 0, despues: 15.5, ver: '.ini__angie' },
  // Smaller: it goes further down the README, and each one weighs megabytes.
  {
    archivo: 'angie-musica.webp',
    opcion: 'musica',
    antes: 1.5,
    despues: 7.5,
    ver: '.pl__escena',
    ancho: 800,
  },
];

const FOTOS = [
  { archivo: 'lore.jpg', url: '?lore=3000&quieto', espera: 3000, ver: '.lore' },
  { archivo: 'cinematica.jpg', url: 'cine/7?cuadro=borde-salida', espera: 2500, ver: '.cine' },
  {
    archivo: 'pagina.jpg',
    url: '?nivel=2&sub-nivel=1',
    aviso: true,
    espera: 4500,
    ver: '.prologo__manual--viaje app-manipulable-system',
  },
];

async function abrir(navegador, { url, sonido }) {
  const contexto = await navegador.newContext({ viewport: TAMANO });
  // The capture must not count as a visit.
  await contexto.route(/goatcounter|gc\.zgo\.at/, (r) => r.abort());
  if (!sonido) {
    await contexto.addInitScript(() => localStorage.setItem('signals-sonido', 'no'));
  }
  const pagina = await contexto.newPage();
  // What the README shows lasts all year: not the Christmas of the day it was captured.
  const direccion = new URL(base + url);
  direccion.searchParams.set('navidad', 'no');
  await pagina.goto(direccion.href);
  return pagina;
}

async function elegir(pagina, opcion) {
  await pagina.waitForTimeout(AVISO_MS);
  // The start menu: a new game is the adventure, apart from it the music.
  const item = opcion === 'musica' ? 'musica' : 'nueva';
  await pagina.locator(`.aa__item--${item}`).click({ timeout: 5000 });
}

async function sacarFoto(navegador, foto) {
  const pagina = await abrir(navegador, foto);
  if (foto.aviso) await elegir(pagina, 'aventura');
  await pagina.waitForTimeout(foto.espera);
  if (!(await pagina.locator(foto.ver).first().isVisible())) {
    throw new Error(`${foto.ver} is not on screen: ${foto.archivo} would be wrong.`);
  }
  await pagina.screenshot({ path: join(aca, foto.archivo), type: 'jpeg', quality: 88 });
  await pagina.context().close();
}

/** Every frame the browser painted, each with its second, counted from where the loop starts. */
async function grabar(navegador, { archivo, opcion, antes, despues, ver }) {
  const pagina = await abrir(navegador, { url: '', sonido: true });
  const cdp = await pagina.context().newCDPSession(pagina);
  const cuadros = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cuadros.push({ t: metadata.timestamp, data });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95 });
  await elegir(pagina, opcion);
  const inicio = Date.now() / 1000 - antes;
  await pagina.waitForTimeout(despues * 1000 + 300);
  await cdp.send('Page.stopScreencast');
  if (!(await pagina.locator(ver).first().isVisible())) {
    throw new Error(`${ver} is not on screen: ${archivo} would be wrong.`);
  }
  await pagina.context().close();
  return cuadros.map(({ t, data }) => ({ t: t - inicio, data }));
}

async function sacarAnimacion(navegador, animacion) {
  const cuadros = await grabar(navegador, animacion);
  const carpeta = mkdtempSync(join(tmpdir(), 'angie-'));
  try {
    // The browser paints when it can; the loop needs a frame every so often.
    const cuantos = Math.round((animacion.antes + animacion.despues) * CUADROS_POR_SEGUNDO);
    for (let i = 0, k = 0; i < cuantos; i++) {
      const t = i / CUADROS_POR_SEGUNDO;
      while (cuadros[k + 1]?.t <= t) k++;
      const nombre = `${String(i).padStart(4, '0')}.jpg`;
      writeFileSync(join(carpeta, nombre), Buffer.from(cuadros[k].data, 'base64'));
    }
    // WebP and not GIF: whole color for the night sky, at half the weight. And `libwebp`, which writes
    // every frame whole: `libwebp_anim` keeps only what changed, and left blocks all over the sky.
    execFileSync(ffmpeg, [
      ...['-v', 'error', '-y', '-framerate', String(CUADROS_POR_SEGUNDO)],
      ...[
        '-i',
        join(carpeta, '%04d.jpg'),
        '-vf',
        `scale=${animacion.ancho ?? 960}:-1:flags=lanczos`,
      ],
      ...['-c:v', 'libwebp', '-quality', '75', '-compression_level', '6', '-loop', '0'],
      join(aca, animacion.archivo),
    ]);
  } finally {
    rmSync(carpeta, { recursive: true });
  }
}

const tareas = [
  ...ANIMACIONES.map((a) => [a.archivo, (navegador) => sacarAnimacion(navegador, a)]),
  ...FOTOS.map((foto) => [foto.archivo, (navegador) => sacarFoto(navegador, foto)]),
];
const pedidas = tareas.filter(([archivo]) => !solo.length || solo.includes(archivo));
if (!pedidas.length) throw new Error(`Nothing to capture: ${tareas.map(([a]) => a).join(', ')}.`);

const navegador = await chromium.launch({
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
try {
  for (const [archivo, sacar] of pedidas) {
    await sacar(navegador);
    console.log(`Done: docs/preview/${archivo}`);
  }
} finally {
  await navegador.close();
}
