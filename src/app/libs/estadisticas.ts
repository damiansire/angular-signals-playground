import type { LugarDelViaje, Partida } from './partida';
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

/**
 * A page of the journey as the events name it: `03-2` is chapter 3, page 2, both counted the way the
 * player reads them. The cinematic before the pages (page -1) and the closing are not pages.
 */
export function nombreDePagina(lugar: LugarDelViaje, forma: FormaDelRecorrido): string | null {
  const cap = forma.capituloDeConcepto[lugar.concepto];
  if (cap === undefined || lugar.pagina < 0) return null;
  return `${String(cap).padStart(2, '0')}-${lugar.pagina + 1}`;
}

/** Whether `lugar` lies past `masLejos` in play order: a chapter later, or a page later in it. */
export function masAdelante(lugar: LugarDelViaje, masLejos: LugarDelViaje | null): boolean {
  if (!masLejos) return true;
  return (
    lugar.concepto > masLejos.concepto ||
    (lugar.concepto === masLejos.concepto && lugar.pagina > masLejos.pagina)
  );
}

/**
 * The challenges a save solved for the first time, by page name. A solved challenge stays in the
 * saved game, so it can only be sent once.
 */
export function resueltosNuevos(
  antes: Partida,
  despues: Partida,
  forma: FormaDelRecorrido,
): string[] {
  const ya = new Set(antes.establecidos);
  return despues.establecidos.flatMap((id) => {
    if (ya.has(id)) return [];
    const [concepto, pagina] = id.split('/').map(Number);
    const nombre = nombreDePagina({ concepto, pagina }, forma);
    return nombre ? [nombre] : [];
  });
}

/** The workshop's pieces this save bought: whether anyone uses it, and what they choose (ADR 0039). */
export function comprasNuevas(antes: Partida, despues: Partida): string[] {
  return despues.compradas
    .filter((id) => !antes.compradas.includes(id))
    .map((id) => `compra-${id}`);
}

/**
 * Where a visit picks up a saved game, or `null` if there is nothing saved to pick up: that is a
 * first visit, or a game erased.
 */
export function dondeRetoma(partida: Partida, forma: FormaDelRecorrido): string | null {
  const { punto, viaje, cinematicas, establecidos } = partida;
  if (viaje) {
    const cap = forma.capituloDeConcepto[viaje.concepto];
    return cap === undefined ? 'cierre' : capitulo(cap);
  }
  if (punto?.lugar === 'prologo') return 'prologo';
  if (punto || partida.prologo || cinematicas.length || establecidos.length) return 'viaje';
  return null;
}

/** How long a challenge took, from entering its page: a finer scale than the visit's minutes. */
export function tramoDeSegundos(ms: number): string {
  const s = ms / 1000;
  if (s < 30) return '<30 s';
  if (s < 60) return '30-60 s';
  if (s < 120) return '1-2 min';
  if (s < 300) return '2-5 min';
  return '5+ min';
}

/**
 * Minutes of visible page that send an event when reached. A visit's length is the last one sent:
 * a notice when the tab closes is lost too often (ADR 0034), and these go out while it is open.
 */
export const MINUTOS_VISIBLES = [2, 5, 10, 20, 40] as const;

/** The marks crossed going from `antes` to `ahora` ms of visible page, as event milestones. */
export function minutosCruzados(antes: number, ahora: number): string[] {
  return MINUTOS_VISIBLES.filter((m) => antes < m * 60_000 && ahora >= m * 60_000).map(
    (m) => `visible-${String(m).padStart(2, '0')}-min`,
  );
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
