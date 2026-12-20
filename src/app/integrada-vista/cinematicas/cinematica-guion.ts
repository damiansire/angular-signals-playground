/**
 * El modelo de las cinemáticas por capítulo: qué se dice, quién lo dice y qué beat visual dispara
 * cada línea. No dibuja nada, así que se prueba como función pura.
 *
 * Reusa el reloj del prólogo (`armarReloj`) a propósito: una línea declara cuánto texto tiene y el
 * reloj calcula cuándo entra. Con dos relojes, el prólogo y los capítulos respirarían distinto, y
 * es la misma tripulación hablando.
 */
import { REGLAS_DE_LINEA, palabrasDe, problemasDeLinea } from '../../libs/guion';
import { armarReloj, type LineaGuion } from '../prologo-guion';

/**
 * `nino` is the kid of the fleet who waves from a porthole in the lore; only speaks in the epilogue.
 * `remache` is the cargo ship stranded in Signal Space that the crew finds in chapter 1 (H15).
 */
export type Hablante =
  'cap' | 'naveA' | 'naveB' | 'nave4' | 'mascota' | 'todos' | 'nino' | 'remache';

/** The prologue's line with the cinematics' cast, which has the kid of the fleet too. */
export interface LineaCine extends Omit<LineaGuion, 'quien'> {
  readonly quien: Hablante;
  /** Beat visual que se enciende cuando entra la línea. Los beats se acumulan: son estados. */
  readonly beat?: string;
  /** Solo en el final: la línea va solo si el jugador estableció todo, o solo si dejó deuda. */
  readonly si?: 'completo' | 'incompleto';
}

export interface Cinematica {
  /** 1..11 are the chapters (one per concept); 12 is the ending, 13 the revelation, 14-15 the epilogue. */
  readonly capitulo: number;
  /** El tagline del concepto: el mismo título que ya tiene en el recorrido. */
  readonly titulo: string;
  /** The law of the world the chapter teaches. Only the script checks it today: nothing shows it. */
  readonly ley: string;
  /** Beats que se encienden antes de la primera línea, en este orden. */
  readonly apertura: readonly string[];
  /** Todos los beats que la escena sabe dibujar (los comunes más los propios). */
  readonly beats: readonly string[];
  readonly lineas: readonly LineaCine[];
}

export type LineaEnPantalla = LineaCine & { readonly t0: number; readonly t1: number };

export const CAPITULO_FINAL = 12;

/**
 * La revelación: va después del capítulo 11 y antes del final, aunque lleve un número más alto. Es
 * la penúltima etapa del recorrido (`docs/historia/recorrido.md`), y en el capítulo 11 no entraba.
 */
export const CAPITULO_REVELACION = 13;

/**
 * The epilogue, after the ending and in both of its branches (ADR 0041): the hill with all of them
 * together, then the fleet. With the exit half open the captain says "Todavía no." (`c12-casa`):
 * the hill is still this world, and "Sin apuro." is what that "not yet" becomes.
 */
export const CAPITULO_EPILOGO_COLINA = 14;
export const CAPITULO_EPILOGO_FLOTA = 15;

/** What plays after the ending, in order. The last one is also the story's last frame. */
export const EPILOGO = [CAPITULO_EPILOGO_COLINA, CAPITULO_EPILOGO_FLOTA] as const;

/** Beats que dibuja el kit común de todas las escenas. */
export const BEATS_COMUNES = ['titulo', 'naves', 'mascota', 'transmision'] as const;

/** Las reglas duras del guion. Son la barra de diseño del juego convertida en chequeo. */
export const REGLAS_GUION = {
  ...REGLAS_DE_LINEA,
  /**
   * Lines per chapter; the peak (6), the revelation and the ending get more air. 11 since the
   * revelation says how long Angie waited (H8): the 42 s cap below still bounds the wait.
   */
  lineas: { min: 4, max: 8, maxLargo: 11 },
  /** Un capítulo que dura más que esto deja de ser ceremonia y pasa a ser espera. */
  duracionMaxMs: 42000,
} as const;

/** Después de la última línea, lo que tarda la escena en asentarse antes de cerrar. */
export const COLA_MS = 1400;

/** Separación entre los beats de apertura: el entorno primero, el héroe después. */
export const PASO_APERTURA_MS = 520;

/** Capítulos con permiso para ser más largos: el pico del medio, la revelación y la salida. */
const LARGOS = new Set([6, CAPITULO_REVELACION, CAPITULO_FINAL]);

/** Las líneas que se juegan en esta partida (el final cambia según lo que quedó establecido). */
export function lineasPara(cine: Cinematica, completo: boolean): readonly LineaCine[] {
  return cine.lineas.filter((l) => l.si === undefined || (l.si === 'completo') === completo);
}

/**
 * El reloj de un capítulo. Sin voz sintética: el ritmo es el de lectura, y es el mismo en todas
 * las máquinas (antes el prólogo cambiaba de duración según hubiera voces en español).
 */
export function relojDe(cine: Cinematica, completo: boolean): readonly LineaEnPantalla[] {
  return armarReloj(lineasPara(cine, completo)) as readonly LineaEnPantalla[];
}

export function duracionDe(reloj: readonly LineaEnPantalla[]): number {
  return reloj.length ? reloj[reloj.length - 1].t1 + COLA_MS : COLA_MS;
}

/**
 * Todo lo que está mal en un capítulo, en castellano. Vacío = se puede jugar. Chequea las dos
 * variantes del final, porque una puede estar bien y la otra no.
 */
export function problemasDe(cine: Cinematica): readonly string[] {
  const p: string[] = [];
  const nombre = `capítulo ${cine.capitulo}`;
  const conocidos = new Set([...BEATS_COMUNES, ...cine.beats]);
  const vistos = new Set<string>();

  if (!cine.titulo.trim()) p.push(`${nombre}: sin título`);
  if (!cine.ley.trim()) p.push(`${nombre}: sin ley`);
  if (palabrasDe(cine.ley) > 9) p.push(`${nombre}: la ley pasa de 9 palabras`);
  for (const b of cine.apertura) {
    if (!conocidos.has(b))
      p.push(`${nombre}: la apertura enciende "${b}", que la escena no declara`);
  }

  for (const l of cine.lineas) {
    const quien = `${nombre} "${l.id}"`;
    if (vistos.has(l.id)) p.push(`${quien}: id repetido`);
    vistos.add(l.id);
    if (!l.txt.trim()) p.push(`${quien}: sin texto`);
    for (const problema of problemasDeLinea(l.txt)) p.push(`${quien}: ${problema}`);
    if (l.beat && !conocidos.has(l.beat)) p.push(`${quien}: beat "${l.beat}" no declarado`);
    if (l.si && cine.capitulo !== CAPITULO_FINAL) p.push(`${quien}: "si" solo va en el final`);
  }
  if (/[—–]/.test(cine.ley)) p.push(`${nombre}: la ley usa raya`);

  const variantes = cine.capitulo === CAPITULO_FINAL ? [true, false] : [true];
  for (const completo of variantes) {
    const lineas = lineasPara(cine, completo);
    const max = LARGOS.has(cine.capitulo) ? REGLAS_GUION.lineas.maxLargo : REGLAS_GUION.lineas.max;
    if (lineas.length < REGLAS_GUION.lineas.min || lineas.length > max) {
      p.push(
        `${nombre}: ${lineas.length} líneas, tiene que tener entre ${REGLAS_GUION.lineas.min} y ${max}`,
      );
    }
    const dura = duracionDe(relojDe(cine, completo));
    if (dura > REGLAS_GUION.duracionMaxMs) p.push(`${nombre}: dura ${Math.round(dura / 1000)} s`);
  }
  return p;
}
