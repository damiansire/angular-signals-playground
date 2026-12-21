import type { SalidaDeAudio } from '../libs/sonido';
import { ESTA_VERSION } from '../libs/esta-version';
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
    buffer = fetch(ESTA_VERSION.recursos + ruta, { signal: AbortSignal.timeout(20_000) })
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

export interface PistaEnLinea {
  /** Full address of the recording. Its server has to allow this origin (CORS). */
  readonly direccion: string;
  /** Second it starts from. */
  readonly desde: number;
  readonly volumen: number;
}

/** How long a recording from outside may take to start before it counts as missing, in ms. */
const ESPERA_EN_LINEA_MS = 12_000;

/**
 * Plays a long recording hosted outside the game while it downloads: decoded whole, like the loops,
 * hours of music would fill the memory. It goes through the same output, so it ducks and mutes like
 * the rest, and it stops downloading when it is switched off or the tab is hidden. If it cannot be
 * heard, `alFallar` runs once, and only while nobody has switched it off.
 */
export function tocarEnLinea(
  salida: () => SalidaDeAudio | null,
  pista: PistaEnLinea,
  entra: number,
  alFallar: () => void,
  crear: () => HTMLAudioElement = () => new Audio(),
): Musica {
  let terminada = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let soltar = (): void => undefined;
  let bajar: (sale: number) => void = () => undefined;

  const empezar = ({ ctx, salida: destino }: SalidaDeAudio): void => {
    const audio = crear();
    const volumen = ctx.createGain();
    const seguir = (): void => {
      if (ctx.state !== 'running') {
        audio.pause();
        return;
      }
      audio.play().catch((e: unknown) => {
        // Hiding the tab before it had started: it plays when the tab comes back.
        if (!(e instanceof DOMException && e.name === 'AbortError')) fallar();
      });
    };
    const fallar = (): void => {
      if (terminada) return;
      terminada = true;
      soltar();
      alFallar();
    };
    const suena = (): void => {
      clearTimeout(timer);
      const ahora = ctx.currentTime;
      volumen.gain.setValueAtTime(0, ahora);
      volumen.gain.linearRampToValueAtTime(pista.volumen, ahora + entra);
    };
    soltar = () => {
      clearTimeout(timer);
      ctx.removeEventListener('statechange', seguir);
      audio.removeEventListener('error', fallar);
      audio.pause();
      // Without its source it stops downloading.
      audio.removeAttribute('src');
      audio.load();
      volumen.disconnect();
    };
    bajar = (sale) => {
      const ahora = ctx.currentTime;
      volumen.gain.cancelScheduledValues(ahora);
      volumen.gain.setValueAtTime(volumen.gain.value, ahora);
      volumen.gain.linearRampToValueAtTime(0, ahora + sale);
    };
    volumen.gain.value = 0;
    volumen.connect(destino);
    audio.crossOrigin = 'anonymous';
    audio.loop = true;
    audio.addEventListener('error', fallar);
    audio.addEventListener('playing', suena, { once: true });
    timer = setTimeout(fallar, ESPERA_EN_LINEA_MS);
    audio.src = pista.direccion;
    audio.currentTime = pista.desde;
    ctx.createMediaElementSource(audio).connect(volumen);
    ctx.addEventListener('statechange', seguir);
    seguir();
  };

  const esperar = (): void => {
    const s = salida();
    if (s) empezar(s);
    else timer = setTimeout(esperar, REVISA_MS);
  };
  esperar();

  return {
    apagar(sale = 0.6) {
      if (terminada) return;
      terminada = true;
      clearTimeout(timer);
      bajar(sale);
      setTimeout(soltar, sale * 1000 + 50);
    },
  };
}

/**
 * A short recorded sting (a cinematic's title, Angie turning into light, the prologue's last chord):
 * plays once, now. With the sound off or the file not ready it is skipped, never played late
 * (sonido.md, rule 4: an effect that already passed does not go off afterwards).
 */
export function tocarGolpe(salida: SalidaDeAudio | null, ruta: string, volumen: number): void {
  if (!salida) return;
  const { ctx } = salida;
  const pedido = ctx.currentTime;
  decodificar(ctx, ruta)
    .then((buffer) => {
      // A sting that arrives late has lost its moment.
      if (ctx.currentTime - pedido > MAXIMA_DEMORA_DEL_GOLPE) return;
      const g = ctx.createGain();
      g.gain.value = volumen;
      g.connect(salida.salida);
      const fuente = ctx.createBufferSource();
      fuente.buffer = buffer;
      fuente.connect(g);
      fuente.start();
    })
    .catch(() => undefined);
}

/** How late a sting may still start, in seconds: the first time it downloads, after that it is instant. */
const MAXIMA_DEMORA_DEL_GOLPE = 0.6;

/** Fetches the stings a scene will need, so the first one is not late. With no sound it does nothing. */
export function precargarGolpes(salida: SalidaDeAudio | null, rutas: readonly string[]): void {
  if (!salida) return;
  for (const ruta of rutas) decodificar(salida.ctx, ruta).catch(() => undefined);
}
