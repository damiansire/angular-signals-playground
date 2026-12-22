// The game's recorded sound effects (ADR 0036, docs/efectos.md): cuts each effect of
// scripts/efectos.json from its CC0 source into public/efectos/ and rewrites the index the app reads
// (src/app/integrada-vista/efectos-grabados-indice.ts).
//
//   node scripts/efectos.mjs
//
// Needs the sources in tmp/efectos/plano/ (outside git; where each one comes from is in
// docs/efectos.md) and FFMPEG with the path of an ffmpeg. Effects already cut from the same source
// and length are kept; cuts nobody uses any more are removed.

import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg';
const plan = JSON.parse(readFileSync(join(raiz, 'scripts/efectos.json'), 'utf8'));
const FUENTES = join(raiz, 'tmp/efectos/plano');
const SALIDA = join(raiz, 'public/efectos');
const INDICE = join(raiz, 'src/app/integrada-vista/efectos-grabados-indice.ts');
mkdirSync(SALIDA, { recursive: true });

/** The loudest sample of a filtered source, in dB: every cut peaks at the same -3 dB. */
function pico(fuente, filtro) {
  const r = spawnSync(
    FFMPEG,
    ['-nostdin', '-i', fuente, '-af', `${filtro},volumedetect`, '-f', 'null', '-'],
    { encoding: 'utf8' },
  );
  return Number(/max_volume: (-?[\d.]+) dB/.exec(r.stderr)?.[1] ?? 0);
}

/**
 * A sustained effect (the anomaly's hum, the radio's static, the wind) plays as a loop: `dura`
 * seconds from a quarter into the source, with the second that follows them faded over their start,
 * so the jump back lands on sound that was already flowing there.
 */
function cortarBucle(origen, dura, destino) {
  const total = Number(
    /Duration: (\d+):(\d+):([\d.]+)/
      .exec(spawnSync(FFMPEG, ['-i', origen], { encoding: 'utf8' }).stderr)
      .slice(1)
      .reduce((a, x, i) => a + x * [3600, 60, 1][i], 0),
  );
  const cruce = 1;
  // A short source loops whole: the loop never asks for more sound than there is.
  dura = Math.min(dura, total - cruce);
  const desde = Math.max(0, Math.min(total * 0.25, total - dura - cruce));
  const filtro =
    `[0:a]atrim=${desde}:${desde + dura},asetpts=PTS-STARTPTS,afade=t=in:d=${cruce}:curve=qsin[cuerpo];` +
    `[1:a]atrim=${desde + dura}:${desde + dura + cruce},asetpts=PTS-STARTPTS,afade=t=out:d=${cruce}:curve=qsin[cola];` +
    '[cuerpo][cola]amix=inputs=2:duration=first:normalize=0[bucle]';
  const tmp = destino.replace(/\.mp3$/, '.wav');
  execFileSync(FFMPEG, [
    '-nostdin',
    '-v',
    'error',
    '-y',
    '-i',
    origen,
    // The same source twice: one input split in two waits on itself and ends after a few ms.
    '-i',
    origen,
    '-filter_complex',
    filtro,
    '-map',
    '[bucle]',
    '-ac',
    '1',
    '-ar',
    '44100',
    tmp,
  ]);
  const ganancia = -3 - pico(tmp, 'anull');
  execFileSync(FFMPEG, [
    '-nostdin',
    '-v',
    'error',
    '-y',
    '-i',
    tmp,
    '-af',
    `volume=${ganancia.toFixed(2)}dB`,
    '-c:a',
    'libmp3lame',
    '-b:a',
    '128k',
    destino,
  ]);
  rmSync(tmp);
  console.log(`${destino.split(/[\\/]/).pop()}: loop of ${dura} s`);
}

/** What the index said last time: a cut whose source is not on this computer is kept as it was. */
const anterior = existsSync(INDICE)
  ? Object.fromEntries(
      [
        ...readFileSync(INDICE, 'utf8').matchAll(
          /(\w+): \{\s*ruta: '([^']+)',\s*volumen: ([\d.]+)/g,
        ),
      ].map(([, cual, ruta, volumen]) => [cual, { ruta, volumen: Number(volumen) }]),
    )
  : {};

const indice = {};
const vigentes = new Set();
for (const [cual, { fuente, dura, volumen, sostenido }] of Object.entries(plan.efectos)) {
  const origen = join(FUENTES, `${fuente}.wav`);
  if (!existsSync(origen)) {
    const hecho = anterior[cual];
    const archivo = hecho?.ruta.replace(/^efectos\//, '');
    if (!hecho || !existsSync(join(SALIDA, archivo)))
      throw new Error(`${cual}: the source ${fuente} is not in tmp/efectos/plano`);
    vigentes.add(archivo);
    indice[cual] = { ruta: hecho.ruta, volumen };
    continue;
  }
  // A short fade at the end: a cut in the middle of a sound clicks.
  const fundido = Math.min(0.12, dura * 0.3);
  const filtro = [
    'silenceremove=start_periods=1:start_threshold=-50dB',
    `atrim=0:${dura}`,
    `afade=t=out:st=${Math.max(0, dura - fundido).toFixed(3)}:d=${fundido.toFixed(3)}`,
  ].join(',');
  const hash = createHash('sha256')
    .update(
      JSON.stringify({ fuente, dura, sostenido, mono: true, bytes: readFileSync(origen).length }),
    )
    .digest('hex')
    .slice(0, 8);
  const archivo = `${cual}.${hash}.mp3`;
  if (sostenido && !existsSync(join(SALIDA, archivo)))
    cortarBucle(origen, dura, join(SALIDA, archivo));
  else if (!existsSync(join(SALIDA, archivo))) {
    const ganancia = -3 - pico(origen, filtro);
    execFileSync(FFMPEG, [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-i',
      origen,
      '-af',
      `${filtro},volume=${ganancia.toFixed(2)}dB`,
      '-ac',
      '1',
      '-ar',
      '44100',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      join(SALIDA, archivo),
    ]);
    console.log(`${cual}: ${archivo} (from ${fuente})`);
  }
  vigentes.add(archivo);
  indice[cual] = { ruta: `efectos/${archivo}`, volumen };
}
for (const f of readdirSync(SALIDA)) {
  if (!vigentes.has(f)) {
    rmSync(join(SALIDA, f));
    console.log(`removed ${f}`);
  }
}

writeFileSync(
  INDICE,
  `// Generated by scripts/efectos.mjs from scripts/efectos.json: do not edit by hand.
export const EFECTOS_GRABADOS = ${JSON.stringify(indice, null, 2)} as const;
`,
);
execFileSync(
  process.execPath,
  [fileURLToPath(import.meta.resolve('prettier/bin/prettier.cjs')), '--write', INDICE],
  { stdio: 'ignore' },
);
console.log(`index: ${Object.keys(indice).length} effects`);
