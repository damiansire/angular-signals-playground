// Cuts a short musical sting from the opening of a Lyria take (docs/musica.md): skips the silence
// before the first note, keeps `--segundos` seconds with a fade-out at the end, and masters it to
// `--lufs` (louder than the loops: a sting marks a moment, it does not sit under a voice).
//
//   node scripts/musica-golpe.mjs <take.mp3> <out.mp3> [--segundos 4.5] [--lufs -18]
//
// Prints the sting's length as JSON. Needs FFMPEG with the path of an ffmpeg.

import { execFileSync, spawnSync } from 'node:child_process';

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
  console.error(
    'usage: node scripts/musica-golpe.mjs <take.mp3> <out.mp3> [--segundos 4.5] [--lufs -18]',
  );
  process.exit(1);
}
const SEGUNDOS = opcion('segundos', 4.5);
const LUFS = opcion('lufs', -18);
const FUNDIDO = Math.min(1.6, SEGUNDOS / 3);

const recorte = [
  'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02',
  `atrim=0:${SEGUNDOS}`,
  `afade=t=in:d=0.01`,
  `afade=t=out:st=${(SEGUNDOS - FUNDIDO).toFixed(2)}:d=${FUNDIDO.toFixed(2)}`,
].join(',');
const medida = spawnSync(
  FFMPEG,
  ['-nostdin', '-hide_banner', '-i', entrada, '-af', `${recorte},ebur128`, '-f', 'null', '-'],
  { encoding: 'utf8' },
).stderr;
const integrada = Number(
  /I:\s+(-?[\d.]+) LUFS/.exec(medida.slice(medida.lastIndexOf('Summary')))?.[1],
);
const ganancia = LUFS - integrada;
execFileSync(FFMPEG, [
  '-nostdin',
  '-v',
  'error',
  '-y',
  '-i',
  entrada,
  '-af',
  `${recorte},volume=${ganancia.toFixed(2)}dB,alimiter=limit=0.89:level=false`,
  '-c:a',
  'libmp3lame',
  '-b:a',
  '128k',
  salida,
]);
console.log(
  JSON.stringify({ dura: SEGUNDOS, lufsAntes: integrada, ganancia: +ganancia.toFixed(2) }),
);
