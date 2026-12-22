// Records an MP4 to share, with the game's own sound: picture from the browser's paints (CDP
// screencast), sound tapped from the Web Audio graph, so it is the exact mix a player hears.
//
//   node scripts/video.mjs <music|play> [--idioma en|es] [--salida file.mp4] [--hoja sheet.jpg]
//                                       [--base url]
//
//   music  /music: the music starts, it rains, snows, clears, and a song is chosen.
//   play   /play: the menu, a new game, the hill and the whole lore, up to the first ships.
//
// The default base is the published site and not the dev server: the bucket of the music only lets
// damiansire.github.io download it (CORS), so on localhost the planet plays no music. The default
// output is pruebas/videos/<video>-<idioma>.mp4, out of git. 1920x1080 at 60 fps, loudness at
// -16 LUFS, the level of social networks: the game itself plays quietly, as background music.
//
// Needs Edge (NAVEGADOR=chromium for Playwright's Chromium, which renders without the GPU and drops
// to ~20 fps on the planet) and ffmpeg with libx264: in the PATH, or FFMPEG=<path>.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';

const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';
const FPS = 60;
// The layout of a 1280-wide window, painted at 1.5x: big enough text to read on a phone.
const VISTA = { width: 1280, height: 720 };
const ESCALA = 1.5;
/** Fades at both ends, in seconds. */
const FUNDIDO = 0.6;

const esperar = (p, ms) => p.waitForTimeout(ms);
const tocar = (p, sel) => p.locator(sel).first().click({ timeout: 8000 });

/**
 * Each video: its address, what is done on it, and from which second after loading it is kept
 * (`desde`). Nothing sounds before the first click, so the cut starts near it: a share that opens
 * mute gets scrolled past.
 */
const VIDEOS = {
  music: {
    // It snows only from December to Epiphany; with `?navidad` the video can be made any day.
    ruta: 'music?navidad',
    desde: 3.2,
    async pasos(p) {
      await esperar(p, 2200);
      await tocar(p, '.pl__tocar');
      await esperar(p, 5500);
      await tocar(p, '.pl__llover');
      await esperar(p, 7000);
      await tocar(p, '.pl__nevar');
      await esperar(p, 7500);
      await tocar(p, '.pl__despejar');
      await esperar(p, 3500);
      await tocar(p, '.pl__tema');
      await esperar(p, 1500);
      await tocar(p, '.pl__temas-lista li:nth-child(3) button');
      await esperar(p, 1200);
      await tocar(p, '.pl__tema');
      await esperar(p, 5500);
    },
  },
  play: {
    ruta: 'play',
    desde: 5.5,
    async pasos(p) {
      // The menu only listens after 6 s.
      await esperar(p, 6500);
      await tocar(p, '.aa__item--nueva');
      await esperar(p, 17500);
      // "Click to start", then the balloons of the hill, each with time to read it. A tap while a
      // balloon is still writing only finishes it, so it taps until the lore opens.
      for (let i = 0; i < 12; i++) {
        if (await p.locator('.lore').first().isVisible()) break;
        await p.mouse.click(640, 420);
        await esperar(p, i === 0 ? 3000 : 3400);
      }
      if (!(await p.locator('.lore').first().isVisible()))
        throw new Error('The lore never opened.');
      // The lore plays by itself (46.7 s). Then the ships of the prologue talk, and it ends on the
      // chocolate ice cream, about 8 s in: waiting for the lore to end keeps that line whole.
      await p.locator('.lore').first().waitFor({ state: 'hidden', timeout: 60000 });
      await esperar(p, 9500);
    },
  },
};

/**
 * Runs in the page before the app: whatever connects to the speakers also goes to a recorder, one
 * per audio context, each with the wall-clock time it started.
 */
function grabarSonido() {
  const conectar = AudioNode.prototype.connect;
  const tomas = new WeakMap();
  const pistas = [];
  window.__pistas = pistas;
  AudioNode.prototype.connect = function (destino, ...resto) {
    const r = conectar.call(this, destino, ...resto);
    if (destino instanceof AudioDestinationNode) {
      const ctx = this.context;
      let toma = tomas.get(ctx);
      if (!toma) {
        toma = ctx.createMediaStreamDestination();
        tomas.set(ctx, toma);
        const pista = { trozos: [], inicio: 0 };
        const rec = new MediaRecorder(toma.stream, {
          mimeType: 'audio/webm;codecs=opus',
          audioBitsPerSecond: 256000,
        });
        rec.ondataavailable = (e) => e.data.size && pista.trozos.push(e.data);
        rec.onstart = () => (pista.inicio = Date.now());
        pista.rec = rec;
        pistas.push(pista);
        rec.start(500);
      }
      conectar.call(this, toma);
    }
    return r;
  };
}

/** Stops the recorders and brings each track as base64, with its start in seconds. */
function sacarSonido() {
  return Promise.all(
    window.__pistas.map(async (p) => {
      await new Promise((r) => {
        p.rec.onstop = r;
        p.rec.stop();
      });
      const datos = await new Promise((r) => {
        const lector = new FileReader();
        lector.onload = () => r(String(lector.result).split(',')[1]);
        lector.readAsDataURL(new Blob(p.trozos, { type: 'audio/webm' }));
      });
      return { inicio: p.inicio / 1000, datos };
    }),
  );
}

async function grabar(video, url) {
  const navegador = await chromium.launch({
    channel: process.env.NAVEGADOR === 'chromium' ? undefined : 'msedge',
    args: [
      '--mute-audio',
      '--autoplay-policy=no-user-gesture-required',
      // Without it the screencast sends the frames at the size of the layout, not of the pixels.
      `--force-device-scale-factor=${ESCALA}`,
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--use-angle=d3d11',
    ],
  });
  try {
    const contexto = await navegador.newContext({ viewport: VISTA, deviceScaleFactor: ESCALA });
    // The recording must not count as a visit.
    await contexto.route(/goatcounter|gc\.zgo\.at/, (r) => r.abort());
    await contexto.addInitScript(grabarSonido);
    const pagina = await contexto.newPage();
    pagina.on('pageerror', (e) => console.error(`Page error: ${e.message}`));
    const cdp = await contexto.newCDPSession(pagina);
    const cuadros = [];
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      cuadros.push({ t: metadata.timestamp, data });
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 92,
      maxWidth: VISTA.width * ESCALA,
      maxHeight: VISTA.height * ESCALA,
    });
    const inicio = Date.now() / 1000;
    await pagina.goto(url);
    await video.pasos(pagina);
    await cdp.send('Page.stopScreencast');
    const fin = Date.now() / 1000;
    const pistas = await pagina.evaluate(sacarSonido);
    const porSegundo = cuadros.length / (fin - inicio);
    console.log(
      `${cuadros.length} frames (${porSegundo.toFixed(0)} per second), ${pistas.length} audio track(s)`,
    );
    if (porSegundo < FPS * 0.75)
      console.warn(`Fewer frames than ${FPS} per second: it will stutter.`);
    return { cuadros, pistas, inicio, fin };
  } finally {
    await navegador.close();
  }
}

function armar({ cuadros, pistas, inicio, fin }, desde, salida) {
  const carpeta = mkdtempSync(join(tmpdir(), 'video-'));
  try {
    const dura = fin - inicio - desde - 0.3;
    const cero = inicio + desde;
    // The browser paints when it can; the video needs a frame every 1/FPS.
    for (let i = 0, k = 0, n = Math.round(dura * FPS); i < n; i++) {
      while (cuadros[k + 1]?.t <= cero + i / FPS) k++;
      const nombre = `${String(i).padStart(5, '0')}.jpg`;
      writeFileSync(join(carpeta, nombre), Buffer.from(cuadros[k].data, 'base64'));
    }
    const entradas = ['-framerate', String(FPS), '-i', join(carpeta, '%05d.jpg')];
    const filtros = [`[0:v]fade=t=in:d=0.4,fade=t=out:st=${dura - FUNDIDO}:d=${FUNDIDO}[v]`];
    pistas.forEach(({ inicio: suena, datos }, j) => {
      const archivo = join(carpeta, `sonido-${j}.webm`);
      writeFileSync(archivo, Buffer.from(datos, 'base64'));
      entradas.push('-i', archivo);
      const corrimiento = suena - cero;
      filtros.push(
        corrimiento >= 0
          ? `[${j + 1}:a]adelay=${Math.round(corrimiento * 1000)}:all=1[a${j}]`
          : `[${j + 1}:a]atrim=start=${-corrimiento},asetpts=PTS-STARTPTS[a${j}]`,
      );
    });
    const mapa = ['-map', '[v]'];
    if (pistas.length) {
      const juntas = pistas.map((_, j) => `[a${j}]`).join('');
      filtros.push(
        `${juntas}amix=inputs=${pistas.length}:normalize=0,apad,atrim=0:${dura},` +
          `loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,` +
          `afade=t=in:d=0.2,afade=t=out:st=${dura - FUNDIDO}:d=${FUNDIDO}[a]`,
      );
      mapa.push('-map', '[a]', '-c:a', 'aac', '-b:a', '192k');
    }
    execFileSync(FFMPEG, [
      ...['-v', 'error', '-y', ...entradas, '-filter_complex', filtros.join(';'), ...mapa],
      ...['-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p'],
      ...['-r', String(FPS), '-t', dura.toFixed(3), '-movflags', '+faststart', salida],
    ]);
    return dura;
  } finally {
    rmSync(carpeta, { recursive: true });
  }
}

/** Sixteen frames spread over the video, to look at it whole before sharing it. */
function hoja(video, dura, salida) {
  execFileSync(FFMPEG, [
    ...['-v', 'error', '-y', '-i', video, '-vf', `fps=${16 / dura},scale=480:-1,tile=4x4`],
    ...['-frames:v', '1', salida],
  ]);
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    idioma: { type: 'string', default: 'en' },
    salida: { type: 'string' },
    hoja: { type: 'string' },
    base: { type: 'string', default: 'https://damiansire.github.io/angular-signals-adventure/' },
  },
});
const nombre = positionals[0];
const video = VIDEOS[nombre];
if (!video) throw new Error(`Which video? ${Object.keys(VIDEOS).join(' or ')}.`);
if (!['en', 'es'].includes(values.idioma)) throw new Error('--idioma is en or es.');

const base = values.base.replace(/\/?$/, '/');
const url = base + (values.idioma === 'en' ? 'en/' : '') + video.ruta;
const salida = values.salida ?? join('pruebas', 'videos', `${nombre}-${values.idioma}.mp4`);
mkdirSync(dirname(salida), { recursive: true });

console.log(`Recording ${url}`);
const dura = armar(await grabar(video, url), video.desde, salida);
console.log(`Done: ${salida} (${dura.toFixed(1)} s)`);
if (values.hoja) {
  hoja(salida, dura, values.hoja);
  console.log(`Sheet: ${values.hoja}`);
}
