import { signal, type Signal } from '@angular/core';
import { sonido, type SalidaDeAudio } from '../libs/sonido';
import { precargarGolpes, precargarGrabada, tocarGolpe, tocarGrabada } from './musica-grabada';
import type { Musica } from './musica-del-presentimiento';
import { MUSICA_EMISORAS, MUSICA_GOLPES } from './musica-emisoras';
import { precargarEfectos } from './efectos-grabados';

/**
 * The recorded background music (docs/musica.md, ADR 0032): one theme per moment of the journey,
 * and a radio to change station. The first station of each moment is the one Damian picked by ear;
 * the others are the candidates that almost made it. Only one moment sounds at a time: asking for
 * another crossfades, so going from one scene to the next is never a cut.
 */
export type MomentoMusical =
  | 'colina'
  | 'despedida'
  | 'casa'
  | 'anomalia'
  | 'manual'
  | 'caos'
  | 'voz'
  | 'armonia'
  | 'arco1'
  | 'arco2'
  | 'arco3'
  | 'revelacion'
  | 'salida'
  // Not a moment of the story: the snow on Angie's planet (`/music`) plays it.
  | 'nieve';

export interface Emisora {
  readonly id: string;
  /** What the station sounds like, for the radio's label. */
  readonly nombre: string;
  readonly ruta: string;
  readonly desde: number;
  readonly hasta: number;
}

export interface EmisorasDeMomento {
  /** Gain on top of the common output: the loops are mastered alike, the scenes are not. */
  readonly volumen: number;
  readonly emisoras: readonly Emisora[];
}

/** The station picked for each moment, kept like the sound preference. */
export const CLAVE_EMISORAS = 'signals-emisoras';

export type Almacen = Pick<Storage, 'getItem' | 'setItem'> | null;

type Elegidas = Partial<Record<MomentoMusical, number>>;

function leerElegidas(almacen: Almacen): Elegidas {
  try {
    const crudo = JSON.parse(almacen?.getItem(CLAVE_EMISORAS) ?? '{}') as unknown;
    return crudo && typeof crudo === 'object' ? (crudo as Elegidas) : {};
  } catch {
    return {};
  }
}

/** The station a moment plays, `0` (the default) when nothing valid was saved. */
export function emisoraGuardada(
  almacen: Almacen,
  momento: MomentoMusical,
  cuantas: number,
): number {
  const i = leerElegidas(almacen)[momento];
  return Number.isInteger(i) && i! >= 0 && i! < cuantas ? i! : 0;
}

export function guardarEmisora(almacen: Almacen, momento: MomentoMusical, i: number): void {
  try {
    almacen?.setItem(CLAVE_EMISORAS, JSON.stringify({ ...leerElegidas(almacen), [momento]: i }));
  } catch {
    // Without storage the choice lasts as long as the tab, which is still something.
  }
}

/**
 * The prologue's stretches, by the prefix of the line being said: the flight home, the anomaly
 * pulling them in (with the minigame), the chaos inside, the voice that answers and Angie's lesson.
 * The manual has its own music while it is open.
 */
const TRAMOS_DEL_PROLOGO: readonly (readonly [string, MomentoMusical])[] = [
  ['casa-', 'casa'],
  ['linea-', 'casa'],
  ['anom-', 'anomalia'],
  ['expl-', 'anomalia'],
  ['dentro-', 'caos'],
  ['voz-', 'voz'],
  ['react-', 'voz'],
  ['reclamo-', 'voz'],
  ['orden-', 'armonia'],
  ['leccion-', 'armonia'],
  ['frase-', 'armonia'],
];

/** The music of the prologue line `id`, or `null` for a line outside the known stretches. */
export function momentoDelPrologo(id: string): MomentoMusical | null {
  return TRAMOS_DEL_PROLOGO.find(([prefijo]) => id.startsWith(prefijo))?.[1] ?? null;
}

/** Each arc of the journey has its theme: I learns to read, II hears the old band, III the truth. */
export function momentoDelArco(arco: 'I' | 'II' | 'III'): MomentoMusical {
  return arco === 'I' ? 'arco1' : arco === 'II' ? 'arco2' : 'arco3';
}

export interface EnLaRadio {
  readonly momento: MomentoMusical;
  /** Which station of the moment is on, from 0. */
  readonly indice: number;
  readonly total: number;
  readonly nombre: string;
}

export interface MusicaDeFondo {
  /** Plays the moment's station. If it is already playing, nothing changes. */
  tocar(momento: MomentoMusical): void;
  /** Fades it out, only if that moment is still the one playing: a later scene may own the music. */
  soltar(momento: MomentoMusical, sale?: number): void;
  /** Fades out whatever plays. */
  callar(sale?: number): void;
  /** Downloads the station a moment would play, so it can come in on cue. */
  precargar(momento: MomentoMusical): void;
  /** Goes to the next station of the moment playing, remembers it, and crossfades to it. */
  cambiarEmisora(): void;
  /** What the radio shows: `null` while no music plays. */
  readonly enLaRadio: Signal<EnLaRadio | null>;
}

/** Crossfade between two moments, in seconds: long enough to feel like the same world. */
const ENTRE_MOMENTOS = 1.5;
/**
 * How long a moment's music takes to come in, in seconds. What sounds before it (the end of Angie's
 * fall) leaves over this same time, so the two cross without a gap.
 */
export const ENTRA_UN_MOMENTO = 2;
/** Changing station by hand: quicker, it answers a touch. */
const ENTRE_EMISORAS = 0.8;

export function crearMusicaDeFondo(
  salida: () => SalidaDeAudio | null,
  emisoras: Readonly<Record<MomentoMusical, EmisorasDeMomento>>,
  almacen: Almacen,
  tocar: typeof tocarGrabada = tocarGrabada,
  precargar: typeof precargarGrabada = precargarGrabada,
): MusicaDeFondo {
  const enLaRadio = signal<EnLaRadio | null>(null);
  let actual: { momento: MomentoMusical; musica: Musica } | null = null;

  const elegida = (momento: MomentoMusical): { indice: number; e: Emisora } | null => {
    const lista = emisoras[momento].emisoras;
    const indice = emisoraGuardada(almacen, momento, lista.length);
    const e = lista[indice];
    return e ? { indice, e } : null;
  };

  const poner = (momento: MomentoMusical, entra: number, sale: number): void => {
    const { volumen, emisoras: lista } = emisoras[momento];
    const cual = elegida(momento);
    if (!cual) return;
    const { indice, e } = cual;
    actual?.musica.apagar(sale);
    actual = {
      momento,
      musica: tocar(salida, { ruta: e.ruta, desde: e.desde, hasta: e.hasta, volumen }, entra),
    };
    enLaRadio.set({ momento, indice, total: lista.length, nombre: e.nombre });
  };

  const callar = (sale = ENTRE_MOMENTOS): void => {
    actual?.musica.apagar(sale);
    actual = null;
    enLaRadio.set(null);
  };

  return {
    enLaRadio: enLaRadio.asReadonly(),
    tocar(momento) {
      if (actual?.momento === momento) return;
      poner(momento, ENTRA_UN_MOMENTO, ENTRE_MOMENTOS);
    },
    soltar(momento, sale) {
      if (actual?.momento === momento) callar(sale);
    },
    callar,
    precargar(momento) {
      const cual = elegida(momento);
      if (cual) precargar(salida, cual.e.ruta);
    },
    cambiarEmisora() {
      if (!actual) return;
      const { momento } = actual;
      const total = emisoras[momento].emisoras.length;
      guardarEmisora(almacen, momento, (emisoraGuardada(almacen, momento, total) + 1) % total);
      poner(momento, ENTRE_EMISORAS, ENTRE_EMISORAS);
    },
  };
}

function almacenDelNavegador(): Almacen {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

let unica: MusicaDeFondo | null = null;

/**
 * The app's only background music, over the common sound output. `salida` only counts the first
 * time: every scene plays through the same output.
 */
export function musicaDeFondo(salida = () => sonido().salidaDeMusica()): MusicaDeFondo {
  if (!unica) {
    const musica = crearMusicaDeFondo(salida, MUSICA_EMISORAS, almacenDelNavegador());
    // Whenever music is asked for, the stings get fetched too: one that has to download first
    // arrives after its moment and is skipped.
    unica = {
      ...musica,
      tocar(momento) {
        precargarGolpesMusicales();
        precargarEfectos();
        musica.tocar(momento);
      },
      precargar(momento) {
        precargarGolpesMusicales();
        precargarEfectos();
        musica.precargar(momento);
      },
    };
  }
  return unica;
}

/**
 * The recorded stings that replaced the synthesized ones: a cinematic's title and its close, Angie
 * turning into light on the hill, and the prologue's last chord when chaos becomes order.
 */
export type GolpeMusical = 'titulo' | 'cierre' | 'luz' | 'final';

export function tocarGolpeMusical(cual: GolpeMusical): void {
  const { ruta, volumen } = MUSICA_GOLPES[cual];
  tocarGolpe(sonido().salida(), ruta, volumen);
}

/** So the first sting of a scene is not late: they are small and download once. */
export function precargarGolpesMusicales(): void {
  precargarGolpes(
    sonido().salida(),
    Object.values(MUSICA_GOLPES).map((g) => g.ruta),
  );
}
