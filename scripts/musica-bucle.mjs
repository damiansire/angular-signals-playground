// Turns a Lyria take into a seamless loop for the app (docs/musica.md).
//
//   node scripts/musica-bucle.mjs <take.mp3> <out.mp3> [--bpm 72] [--lufs -20]
//
// It looks for the stretch of the song whose end sounds most like its start (same harmony, same
// energy, same place in the bar), bakes a crossfade from the end into the start, and writes the
// loop with one second of its own tail before it and one second of its head after it: the app
// loops between those two points, and the seam stays continuous even if a browser's mp3 decoder
// shifts the samples a little. Prints the loop points as JSON for `PistaGrabada`.
// Needs FFMPEG with the path of an ffmpeg (or ffmpeg on the PATH).

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';
const args = process.argv.slice(2);
const opcion = (nombre, porDefecto) => {
  const i = args.indexOf(`--${nombre}`);
  return i >= 0 ? Number(args[i + 1]) : porDefecto;
};
const [entrada, salida] = args.filter(
  (a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'),
);
if (!entrada || !salida) {
  console.error('usage: node scripts/musica-bucle.mjs <take.mp3> <out.mp3> [--bpm N] [--lufs -20]');
  process.exit(1);
}
const BPM = opcion('bpm', 0);
const LUFS = opcion('lufs', -20);
const SR = 44100;
/** Pre-roll and post-roll around the loop, in seconds. */
const MARGEN = 1;

function leer(ruta) {
  const crudo = execFileSync(
    FFMPEG,
    ['-nostdin', '-v', 'error', '-i', ruta, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'],
    { maxBuffer: 1 << 30 },
  );
  const todo = new Float32Array(crudo.buffer, crudo.byteOffset, crudo.byteLength / 4);
  const n = todo.length / 2;
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    l[i] = todo[2 * i];
    r[i] = todo[2 * i + 1];
  }
  return { l, r, n };
}

/** In-place radix-2 FFT, enough for a few thousand analysis frames. */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const cr = Math.cos(ang * k);
        const ci = Math.sin(ang * k);
        const a = i + k;
        const b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci;
        const ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr;
        im[b] = im[a] - ti;
        re[a] += tr;
        im[a] += ti;
      }
    }
  }
}

/** Log-spaced band energies every HOP samples: what "sounds the same" means for the search. */
const HOP = 1024;
const VENTANA = 4096;
const BANDAS = 36;
function rasgos({ l, r, n }) {
  const cuadros = Math.floor((n - VENTANA) / HOP);
  const limites = Array.from({ length: BANDAS + 1 }, (_, b) =>
    Math.round((60 * Math.pow(8000 / 60, b / BANDAS) * VENTANA) / SR),
  );
  const out = [];
  const hann = Float64Array.from(
    { length: VENTANA },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / VENTANA),
  );
  for (let c = 0; c < cuadros; c++) {
    const re = new Float64Array(VENTANA);
    const im = new Float64Array(VENTANA);
    for (let i = 0; i < VENTANA; i++) re[i] = ((l[c * HOP + i] + r[c * HOP + i]) / 2) * hann[i];
    fft(re, im);
    const v = new Float64Array(BANDAS);
    for (let b = 0; b < BANDAS; b++) {
      let e = 0;
      for (let k = limites[b]; k < Math.max(limites[b + 1], limites[b] + 1); k++)
        e += re[k] ** 2 + im[k] ** 2;
      v[b] = Math.log10(1e-9 + e);
    }
    out.push(v);
  }
  return out;
}

function parecido(f, a, b, largo) {
  let suma = 0;
  for (let i = 0; i < largo; i++) {
    const x = f[a + i];
    const y = f[b + i];
    let d = 0;
    for (let k = 0; k < BANDAS; k++) d += (x[k] - y[k]) ** 2;
    suma += Math.sqrt(d / BANDAS);
  }
  return suma / largo;
}

const audio = leer(entrada);
const dura = audio.n / SR;
const f = rasgos(audio);
const porSeg = SR / HOP;
// Lyria tends to open softly and to wind down: the loop lives in the steady middle.
const primero = Math.round(6 * porSeg);
const ultimo = f.length - Math.round(10 * porSeg);
const comparar = Math.round(6 * porSeg);
const minLargo = Math.round(Math.min(45, dura * 0.45) * porSeg);

// The tempo, from how the onsets repeat: a loop that is not a whole number of bars stumbles at the
// seam even when the harmony matches. A stated --bpm only breaks ties between double and half time.
const flujo = f.map((v, c) =>
  c === 0 ? 0 : v.reduce((s, x, k) => s + Math.max(0, x - f[c - 1][k]), 0),
);
const media = flujo.reduce((s, x) => s + x, 0) / flujo.length;
const centrado = flujo.map((x) => x - media);
let periodo = 0;
let mejorAuto = -Infinity;
for (let lag = Math.round((60 / 160) * porSeg); lag <= Math.round((60 / 50) * porSeg); lag++) {
  let s = 0;
  for (let c = 0; c + lag < centrado.length; c++) s += centrado[c] * centrado[c + lag];
  s /= centrado.length - lag;
  const bpmDelLag = (60 * porSeg) / lag;
  const cerca = BPM ? Math.exp(-(Math.log2(bpmDelLag / BPM) ** 2) * 8) : 1;
  if (s * (0.5 + cerca) > mejorAuto) {
    mejorAuto = s * (0.5 + cerca);
    periodo = lag;
  }
}
// Refine the beat to a fraction of a frame: over many beats a rounded period drifts.
{
  let mejorFino = -Infinity;
  let fino = periodo;
  for (let p = periodo - 1; p <= periodo + 1; p += 0.02) {
    let s = 0;
    for (let k = 8; k <= 64; k *= 2) {
      const lag = Math.round(p * k);
      for (let c = 0; c + lag < centrado.length; c++) s += centrado[c] * centrado[c + lag];
    }
    if (s > mejorFino) {
      mejorFino = s;
      fino = p;
    }
  }
  periodo = fino;
}
const compas = periodo * 4;
const tempo = (60 * porSeg) / periodo;

let mejor = { costo: Infinity, a: 0, b: 0 };
for (let a = primero; a < f.length; a += 1) {
  // Whole phrases of four bars, as the prompts ask: a seam in the middle of a phrase is heard.
  for (let m = 4 * Math.ceil(minLargo / compas / 4); a + m * compas + comparar < ultimo; m += 4) {
    const b = Math.round(a + m * compas);
    const costo = parecido(f, a - Math.round(porSeg), b - Math.round(porSeg), comparar);
    // Longer loops repeat less: a small bonus per bar keeps the search from picking a short one.
    const ajustado = costo - 0.004 * m;
    if (ajustado < mejor.costo) mejor = { costo: ajustado, crudo: costo, a, b, compases: m };
  }
}

// Sample-accurate refinement: slide the end until its waveform lines up with the start.
const muestra = (c) => c * HOP;
let a = muestra(mejor.a);
let b = muestra(mejor.b);
const VENTANA_FINA = Math.round(0.25 * SR);
let mejorDesfase = 0;
let mejorCorr = -Infinity;
const mono = (i) => (audio.l[i] + audio.r[i]) / 2;
for (let d = -Math.round(0.03 * SR); d <= Math.round(0.03 * SR); d++) {
  let s = 0;
  for (let i = 0; i < VENTANA_FINA; i += 2) s += mono(a + i) * mono(b + d + i);
  if (s > mejorCorr) {
    mejorCorr = s;
    mejorDesfase = d;
  }
}
b += mejorDesfase;
const largo = b - a;

// Bake the seam: the last bar of the loop fades out while the music that led into its start fades
// in, so the jump back lands on audio that was already flowing there.
const cruce = Math.min(Math.round(1.5 * SR), Math.round(a - MARGEN * SR));
const pre = Math.round(MARGEN * SR);
const total = pre + largo + pre;
const L = new Float32Array(total);
const R = new Float32Array(total);
for (let i = 0; i < pre; i++) {
  L[i] = audio.l[a - pre + i];
  R[i] = audio.r[a - pre + i];
}
for (let i = 0; i < largo; i++) {
  let l = audio.l[a + i];
  let r = audio.r[a + i];
  const enCruce = i - (largo - cruce);
  if (enCruce >= 0) {
    const x = enCruce / cruce;
    const sale = Math.cos((x * Math.PI) / 2);
    const entra = Math.sin((x * Math.PI) / 2);
    l = l * sale + audio.l[a - cruce + enCruce] * entra;
    r = r * sale + audio.r[a - cruce + enCruce] * entra;
  }
  L[pre + i] = l;
  R[pre + i] = r;
}
for (let i = 0; i < pre; i++) {
  L[pre + largo + i] = audio.l[a + i];
  R[pre + largo + i] = audio.r[a + i];
}

const tmp = mkdtempSync(join(tmpdir(), 'musica-bucle-'));
const pcm = new Float32Array(total * 2);
for (let i = 0; i < total; i++) {
  pcm[2 * i] = L[i];
  pcm[2 * i + 1] = R[i];
}
const crudo = join(tmp, 'bucle.f32');
writeFileSync(crudo, Buffer.from(pcm.buffer));
// ffmpeg prints the loudness summary on stderr.
const resumen = spawnSync(
  FFMPEG,
  [
    '-nostdin',
    '-hide_banner',
    '-f',
    'f32le',
    '-ar',
    String(SR),
    '-ac',
    '2',
    '-i',
    crudo,
    '-af',
    'ebur128',
    '-f',
    'null',
    '-',
  ],
  { encoding: 'utf8', maxBuffer: 1 << 26 },
).stderr;
const integrada = Number(
  /I:\s+(-?[\d.]+) LUFS/.exec(resumen.slice(resumen.lastIndexOf('Summary')))?.[1],
);
const ganancia = LUFS - integrada;
execFileSync(FFMPEG, [
  '-nostdin',
  '-v',
  'error',
  '-y',
  '-f',
  'f32le',
  '-ar',
  String(SR),
  '-ac',
  '2',
  '-i',
  crudo,
  '-af',
  `volume=${ganancia.toFixed(2)}dB,alimiter=limit=0.89:level=false`,
  '-c:a',
  'libmp3lame',
  '-b:a',
  '128k',
  salida,
]);
rmSync(tmp, { recursive: true, force: true });

console.log(
  JSON.stringify({
    desde: MARGEN,
    hasta: +(MARGEN + largo / SR).toFixed(4),
    tempo: +tempo.toFixed(2),
    compases: mejor.compases,
    original: { desde: +(a / SR).toFixed(3), hasta: +(b / SR).toFixed(3), dura: +dura.toFixed(2) },
    parecido: +mejor.crudo.toFixed(3),
    lufsAntes: integrada,
    ganancia: +ganancia.toFixed(2),
  }),
);
