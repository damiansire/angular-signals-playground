// Regenerates the pictures of the README, captured from the game instead of drawn, so the README
// shows it as it is:
//
//   angie-viaja.webp   what follows the touch on the headphones notice: Angie turns into light,
//                      falls on her planet and the title comes in. It loops.
//   lore.jpg, cinematica.jpg, pagina.jpg   one scene of each kind
//
//   node docs/preview/capturar.mjs [base-url] [only-this-file …]
//
// The default base is the dev server (`npm start`), so a change shows before it is published; the
// lore only opens at a given second there. Uses Playwright's Chromium, the one of the tests. The
// animation also needs ffmpeg with libwebp: in the PATH, or FFMPEG=<path>.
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

/** The notice only listens after 6 s, and a synthetic click does not pass it. */
const AVISO_MS = 6500;
/**
 * How long the loop is, in seconds. It starts with Angie already alone, about to jump: the notice
 * before it, with its bubble and its headphones, is another screen. It ends with the title whole, and
 * time to read it.
 */
const DURA = 13.5;
const CUADROS_POR_SEGUNDO = 25;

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
  await pagina.goto(base + url);
  return pagina;
}

/** A real click: on the adventure if the first screen gives a choice, or anywhere if it does not. */
async function pasarElAviso(pagina) {
  await pagina.waitForTimeout(AVISO_MS);
  const aventura = pagina.locator('.aa__opcion--aventura');
  if (await aventura.count()) await aventura.click({ timeout: 5000 });
  else await pagina.mouse.click(TAMANO.width / 2, TAMANO.height - 80);
}

async function sacarFoto(navegador, foto) {
  const pagina = await abrir(navegador, foto);
  if (foto.aviso) await pasarElAviso(pagina);
  await pagina.waitForTimeout(foto.espera);
  if (!(await pagina.locator(foto.ver).first().isVisible())) {
    throw new Error(`${foto.ver} is not on screen: ${foto.archivo} would be wrong.`);
  }
  await pagina.screenshot({ path: join(aca, foto.archivo), type: 'jpeg', quality: 88 });
  await pagina.context().close();
}

/** Every frame the browser painted, each with its second, counted from where the loop starts. */
async function grabar(navegador) {
  const pagina = await abrir(navegador, { url: '', sonido: true });
  const cdp = await pagina.context().newCDPSession(pagina);
  const cuadros = [];
  cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    cuadros.push({ t: metadata.timestamp, data });
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95 });
  await pasarElAviso(pagina);
  // Seen from the page and not counted from the touch: a slow machine takes longer to get there.
  const sola = await pagina.waitForFunction(
    () => {
      const globo = document.querySelector('.aa__dicho');
      return (!globo || Number(getComputedStyle(globo).opacity) < 0.02) && Date.now() / 1000;
    },
    null,
    { polling: 'raf', timeout: 10_000 },
  );
  // A couple of frames later: the bubble's last trace is still in the one being painted.
  const inicio = (await sola.jsonValue()) + 0.08;
  await pagina.waitForTimeout(DURA * 1000 + 300);
  await cdp.send('Page.stopScreencast');
  if (!(await pagina.locator('.ini__angie').first().isVisible())) {
    throw new Error('Angie is not on her hill: the animation would be wrong.');
  }
  await pagina.context().close();
  return cuadros.map(({ t, data }) => ({ t: t - inicio, data }));
}

async function sacarAnimacion(navegador, archivo) {
  const cuadros = await grabar(navegador);
  const carpeta = mkdtempSync(join(tmpdir(), 'angie-viaja-'));
  try {
    // The browser paints when it can; the loop needs a frame every so often.
    const cuantos = Math.round(DURA * CUADROS_POR_SEGUNDO);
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
      ...['-i', join(carpeta, '%04d.jpg'), '-vf', 'scale=960:-1:flags=lanczos'],
      ...['-c:v', 'libwebp', '-quality', '75', '-compression_level', '6', '-loop', '0'],
      join(aca, archivo),
    ]);
  } finally {
    rmSync(carpeta, { recursive: true });
  }
}

const tareas = [
  ['angie-viaja.webp', sacarAnimacion],
  ...FOTOS.map((foto) => [foto.archivo, (navegador) => sacarFoto(navegador, foto)]),
];
const pedidas = tareas.filter(([archivo]) => !solo.length || solo.includes(archivo));
if (!pedidas.length) throw new Error(`Nothing to capture: ${tareas.map(([a]) => a).join(', ')}.`);

const navegador = await chromium.launch({
  args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required'],
});
try {
  for (const [archivo, sacar] of pedidas) {
    await sacar(navegador, archivo);
    console.log(`Done: docs/preview/${archivo}`);
  }
} finally {
  await navegador.close();
}
