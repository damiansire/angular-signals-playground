import type { Partida } from './partida';
import { CONTADOR, seCuenta, type Visita } from './visitas';

/**
 * The journey as GoatCounter events, split by what the player said they know about signals
 * (ADR 0034). GoatCounter events carry no data of their own, so the answer goes in the event's name
 * and the time in its title. Nothing that tells one player from another leaves the browser.
 */

/** What the journey looks like today, given by the view: libs does not know its chapters. */
export interface FormaDelRecorrido {
  /** The prologue lines it can resume from, in order (`PUNTOS_DEL_PROLOGO`). */
  readonly puntosDelPrologo: readonly string[];
  /** The chapter of each journey concept (`CAPITULO_DE_CONCEPTO`). */
  readonly capituloDeConcepto: readonly number[];
  readonly cinematicaRevelacion: number;
  readonly cinematicaFinal: number;
}

export const LINEA_DEL_MANUAL = 'anom-manual';
export const SIN_RESPUESTA = 'sin-respuesta';

const capitulo = (n: number): string => `capitulo-${String(n).padStart(2, '0')}`;

/** Every milestone of the journey, in the order it is played: the funnel reads in this order. */
export function hitosDelRecorrido(forma: FormaDelRecorrido): string[] {
  return ['prologo', 'manual', ...forma.capituloDeConcepto.map(capitulo), 'revelacion', 'final'];
}

/**
 * The milestones the saved game shows right now. Only what was really played: skipping the
 * prologue or opening a chapter from a link does not count the milestones before it.
 */
export function hitosDe(partida: Partida, forma: FormaDelRecorrido): Set<string> {
  const hitos = new Set<string>();
  const { punto, viaje, cinematicas } = partida;
  if (punto?.lugar === 'prologo') {
    hitos.add('prologo');
    const donde = forma.puntosDelPrologo.indexOf(punto.linea);
    const manual = forma.puntosDelPrologo.indexOf(LINEA_DEL_MANUAL);
    if (manual >= 0 && donde >= manual) hitos.add('manual');
  }
  for (const n of cinematicas) {
    if (forma.capituloDeConcepto.includes(n)) hitos.add(capitulo(n));
    if (n === forma.cinematicaRevelacion) hitos.add('revelacion');
    if (n === forma.cinematicaFinal) hitos.add('final');
  }
  // A chapter can be entered and its cinematic left halfway: the place in the journey says it too.
  const delViaje = viaje && forma.capituloDeConcepto[viaje.concepto];
  if (delViaje) hitos.add(capitulo(delViaje));
  return hitos;
}

/**
 * The milestones a save reached for the first time, in journey order. What was already there when the
 * game loaded is never sent, so coming back another day does not count it twice.
 */
export function hitosNuevos(antes: Partida, despues: Partida, forma: FormaDelRecorrido): string[] {
  const ya = hitosDe(antes, forma);
  const ahora = hitosDe(despues, forma);
  return hitosDelRecorrido(forma).filter((h) => ahora.has(h) && !ya.has(h));
}

/** `<milestone>/<answer>`: filtering the dashboard by `/experto` gives one group whole. */
export function nombreDelEvento(hito: string, experiencia: string | null): string {
  const exp = experiencia && /^[a-z-]+$/.test(experiencia) ? experiencia : SIN_RESPUESTA;
  return `${hito}/${exp}`;
}

/** The answer is sent once: when this visit found none saved and now there is one. */
export function respuestaNueva(alAbrir: string | null, ahora: string | null): string | null {
  return alAbrir === null && ahora !== null ? ahora : null;
}

/** Ranges and not minutes: a dashboard with one row per minute could not be read. */
export function tramoDeMinutos(ms: number): string {
  const min = ms / 60_000;
  if (min < 2) return '<2 min';
  if (min < 5) return '2-5 min';
  if (min < 15) return '5-15 min';
  if (min < 30) return '15-30 min';
  return '30+ min';
}

/** The pixel for an event, or `null` where nothing is counted (dev server, previews, bots). */
export function urlDeEvento(
  donde: Pick<Visita, 'host' | 'automatizado'>,
  nombre: string,
  titulo: string,
): string | null {
  if (!seCuenta(donde)) return null;
  return `${CONTADOR}?${new URLSearchParams({ p: nombre, t: titulo, e: 'true' })}`;
}
