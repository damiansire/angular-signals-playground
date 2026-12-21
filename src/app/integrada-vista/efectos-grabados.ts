import { isDevMode } from '@angular/core';
import { sonido, type SalidaDeAudio } from '../libs/sonido';
import { ESTA_VERSION } from '../libs/esta-version';
import { EFECTOS_GRABADOS } from './efectos-grabados-indice';

/**
 * The recorded sound effects that replaced the synthesized ones (Damian, 2026-12-17: «todo lo que
 * teníamos antes que era sintetizado… cámbialos»; ADR 0036). All CC0, so the public repo and site
 * can carry them. Each is a short file played once; a scene asks for it and, if the recording is
 * not ready yet, falls back to its old synthesized sound, so nothing ever goes silent or late.
 */
export type EfectoGrabado = keyof typeof EFECTOS_GRABADOS;

/**
 * In development the listening page can swap an effect for one of its candidates, so it is heard
 * in the real scene before it is chosen: `{ "pop": "escuchar/efectos/pop-b.mp3" }`.
 */
export const CLAVE_EFECTOS_DE_PRUEBA = 'signals-efectos-prueba';

function enPrueba(): Partial<Record<EfectoGrabado, string>> {
  if (!isDevMode()) return {};
  try {
    return JSON.parse(localStorage.getItem(CLAVE_EFECTOS_DE_PRUEBA) ?? '{}') as Partial<
      Record<EfectoGrabado, string>
    >;
  } catch {
    return {};
  }
}

function rutaDe(cual: EfectoGrabado): string {
  return enPrueba()[cual] ?? EFECTOS_GRABADOS[cual].ruta;
}

/** Decoded once per audio context; only what is already decoded can sound right now. */
const listos = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
const pedidos = new WeakMap<BaseAudioContext, Set<string>>();
/** When a file last failed: a scene asks every frame, and a broken file must not be fetched each time. */
const fallas = new Map<string, number>();
const ESPERA_TRAS_FALLA_MS = 10_000;

function pedir(ctx: BaseAudioContext, ruta: string): void {
  let enCurso = pedidos.get(ctx);
  if (!enCurso) pedidos.set(ctx, (enCurso = new Set()));
  if (enCurso.has(ruta)) return;
  if (Date.now() - (fallas.get(ruta) ?? -Infinity) < ESPERA_TRAS_FALLA_MS) return;
  enCurso.add(ruta);
  fetch(ESTA_VERSION.recursos + ruta, { signal: AbortSignal.timeout(20_000) })
    .then((r) => {
      if (!r.ok) throw new Error(`${ruta}: ${r.status}`);
      return r.arrayBuffer();
    })
    .then((datos) => ctx.decodeAudioData(datos))
    .then((buffer) => {
      let mapa = listos.get(ctx);
      if (!mapa) listos.set(ctx, (mapa = new Map()));
      mapa.set(ruta, buffer);
    })
    // A failed download may be asked again by the next scene.
    .catch(() => {
      enCurso.delete(ruta);
      fallas.set(ruta, Date.now());
    });
}

/** Fetches every effect, so each one is ready when its moment comes. With no sound it does nothing. */
export function precargarEfectos(salida: SalidaDeAudio | null = sonido().salida()): void {
  if (!salida) return;
  for (const cual of Object.keys(EFECTOS_GRABADOS) as EfectoGrabado[])
    pedir(salida.ctx, rutaDe(cual));
}

/**
 * The decoded recording of a sustained effect (hum, static, wind), for a scene that loops it and
 * shapes it every frame; `null` while it is not ready, and the scene keeps its synthesized one.
 */
export function bufferDeEfecto(cual: EfectoGrabado, ctx: BaseAudioContext): AudioBuffer | null {
  const ruta = rutaDe(cual);
  const buffer = listos.get(ctx)?.get(ruta);
  if (!buffer) pedir(ctx, ruta);
  return buffer ?? null;
}

/** The volume an effect was given in `scripts/efectos.json`. */
export function volumenDeEfecto(cual: EfectoGrabado): number {
  return EFECTOS_GRABADOS[cual].volumen;
}

export interface ComoSuena {
  /** On top of the effect's own volume. */
  readonly volumen?: number;
  /** -1 (left) to 1 (right). */
  readonly paneo?: number;
  /** Playback rate: above 1 sounds higher and shorter. */
  readonly tono?: number;
  /** Seconds it sounds before fading out; without it, the whole file. */
  readonly dura?: number;
}

/**
 * The effects recorded as loops for a scene to sustain and shape (`bufferDeEfecto`). Ten seconds of
 * wind at full volume fired as a one-shot covered three whole lines of the lore (Damian,
 * 2026-12-19: «un sonido horrible de fondo»): as a hit they always get a cut.
 */
export const EFECTOS_SOSTENIDOS = [
  'zumbido',
  'estatica',
  'viento',
] as const satisfies readonly EfectoGrabado[];

/** How long a sustained effect lasts when a scene fires it as a hit and gives no `dura`. */
export const GOLPE_DE_SOSTENIDO_S = 0.8;

/** Seconds the effect sounds when played as a hit, or `null` for the whole recording. */
export function cuantoSuena(cual: EfectoGrabado, como: ComoSuena = {}): number | null {
  const sostenido = (EFECTOS_SOSTENIDOS as readonly EfectoGrabado[]).includes(cual);
  return como.dura ?? (sostenido ? GOLPE_DE_SOSTENIDO_S : null);
}

/**
 * Plays the recorded effect now and says whether it did. `false` (no sound, or the file not decoded
 * yet) lets the caller play its synthesized sound instead. With the effects switched off it plays
 * nothing and still says `true`: the synthesized one must not sound in its place.
 */
export function tocarEfecto(
  cual: EfectoGrabado,
  como: ComoSuena = {},
  salida: SalidaDeAudio | null = sonido().salidaDeEfectos(),
): boolean {
  if (!sonido().efectosActivos()) return true;
  if (!salida) return false;
  const { ctx } = salida;
  const ruta = rutaDe(cual);
  const buffer = listos.get(ctx)?.get(ruta);
  if (!buffer) {
    pedir(ctx, ruta);
    return false;
  }
  try {
    const g = ctx.createGain();
    g.gain.value = EFECTOS_GRABADOS[cual].volumen * (como.volumen ?? 1);
    let destino: AudioNode = salida.salida;
    if (como.paneo && typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, como.paneo));
      p.connect(destino);
      destino = p;
    }
    g.connect(destino);
    const fuente = ctx.createBufferSource();
    fuente.buffer = buffer;
    if (como.tono) fuente.playbackRate.value = como.tono;
    fuente.connect(g);
    const inicio = ctx.currentTime;
    fuente.start(inicio);
    const dura = cuantoSuena(cual, como);
    if (dura !== null) {
      // A cut that does not click: in and out with a fade.
      const nivel = g.gain.value;
      const fundido = Math.min(0.3, dura / 2);
      g.gain.setValueAtTime(0, inicio);
      g.gain.linearRampToValueAtTime(nivel, inicio + Math.min(0.08, dura / 4));
      g.gain.setValueAtTime(nivel, inicio + dura - fundido);
      g.gain.linearRampToValueAtTime(0, inicio + dura);
      fuente.stop(inicio + dura + 0.02);
    }
    return true;
  } catch {
    return false;
  }
}
