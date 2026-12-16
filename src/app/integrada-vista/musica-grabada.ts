import type { SalidaDeAudio } from '../libs/sonido';
import type { Musica } from './musica-del-presentimiento';

/**
 * A recorded music loop (Lyria, see docs/musica.md). Each file carries one second of the loop's own
 * tail before it and one second of its head after it, so the seam stays continuous even when a
 * browser's mp3 decoder shifts the samples by a few milliseconds: the loop points land on the same
 * music either way.
 */
export interface PistaGrabada {
  /** Path of the mp3, relative to the `<base href>`. */
  readonly ruta: string;
  /** Where the loop starts and ends inside the file, in seconds. */
  readonly desde: number;
  readonly hasta: number;
  /** Gain on top of the common output: the files are mastered to the same loudness. */
  readonly volumen: number;
}

/** While there is no sound, how often it checks whether it came back, in ms. */
const REVISA_MS = 1000;

/** A file is fetched and decoded once per audio context, and reused by every scene that plays it. */
const decodificadas = new WeakMap<BaseAudioContext, Map<string, Promise<AudioBuffer>>>();

function decodificar(ctx: BaseAudioContext, ruta: string): Promise<AudioBuffer> {
  let porRuta = decodificadas.get(ctx);
  if (!porRuta) decodificadas.set(ctx, (porRuta = new Map()));
  let buffer = porRuta.get(ruta);
  if (!buffer) {
    buffer = fetch(ruta, { signal: AbortSignal.timeout(20_000) })
      .then((r) => {
        if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
        return r.arrayBuffer();
      })
      .then((datos) => ctx.decodeAudioData(datos));
    // A failed download is not remembered: the next scene that asks tries again.
    buffer.catch(() => porRuta.delete(ruta));
    porRuta.set(ruta, buffer);
  }
  return buffer;
}

/**
 * Downloads and decodes a loop ahead of time, so it can start the moment it is asked for. With the
 * sound off there is no output and nothing is downloaded; a failure is left for `tocarGrabada`.
 */
export function precargarGrabada(salida: () => SalidaDeAudio | null, ruta: string): void {
  const s = salida();
  if (s) decodificar(s.ctx, ruta).catch(() => undefined);
}

/**
 * Plays the loop until it is switched off, fading in over `entra` seconds. With the sound off it
 * waits and downloads nothing; once the sound comes on, the music starts there. If the file never
 * arrives, the scene stays silent and nothing throws.
 */
export function tocarGrabada(
  salida: () => SalidaDeAudio | null,
  pista: PistaGrabada,
  entra = 2,
): Musica {
  let apagada = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fuente: AudioBufferSourceNode | null = null;
  let volumen: GainNode | null = null;

  const empezar = async (s: SalidaDeAudio): Promise<void> => {
    try {
      const buffer = await decodificar(s.ctx, pista.ruta);
      if (apagada) return;
      const { ctx } = s;
      volumen = ctx.createGain();
      volumen.connect(s.salida);
      fuente = ctx.createBufferSource();
      fuente.buffer = buffer;
      fuente.loop = true;
      fuente.loopStart = pista.desde;
      fuente.loopEnd = Math.min(pista.hasta, buffer.duration);
      fuente.connect(volumen);
      const ahora = ctx.currentTime;
      volumen.gain.setValueAtTime(0, ahora);
      volumen.gain.linearRampToValueAtTime(pista.volumen, ahora + entra);
      fuente.start(ahora, pista.desde);
    } catch {
      // Without the file the scene is the same, in silence.
    }
  };

  const esperar = (): void => {
    if (apagada) return;
    const s = salida();
    if (s) void empezar(s);
    else timer = setTimeout(esperar, REVISA_MS);
  };
  esperar();

  return {
    apagar(sale = 0.6) {
      apagada = true;
      clearTimeout(timer);
      try {
        if (volumen && fuente) {
          const ahora = volumen.context.currentTime;
          volumen.gain.cancelScheduledValues(ahora);
          volumen.gain.setValueAtTime(volumen.gain.value, ahora);
          volumen.gain.linearRampToValueAtTime(0, ahora + sale);
          fuente.stop(ahora + sale + 0.05);
        }
      } catch {
        // It was already stopped.
      }
    },
  };
}
