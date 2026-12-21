/**
 * The opening lore: what the narrator says and when each shot starts. It draws nothing, so it is
 * tested as a pure function. The lines were approved by Damian on 2026-12-18
 * (`docs/historia/lore-inicial.md`), the first three in a second pass that day: they are not
 * reworded here, only broken into lines to fit.
 *
 * The narrator speaks from outside, in the third person ("ellos", never "huimos") and without
 * Angie's voice: whoever plays must not hear her in the crew's past before the revelation.
 */
import { PRESUPUESTO, armarReloj, type LineaMedible, type Presupuesto } from '../prologo-guion';

export interface LineaDelLore extends LineaMedible {
  readonly quien: 'narrador';
}

export type LineaDelLoreEnReloj = LineaDelLore & { readonly t0: number; readonly t1: number };

export const LORE_INICIAL: readonly LineaDelLore[] = [
  // The caret blinks a moment before anyone speaks: it is where the hill's last light went.
  {
    id: 'lore-necesitaba',
    quien: 'narrador',
    txt: $localize`:@@lore-necesitaba:Al principio, la IA necesitaba\na los programadores.`,
    hueco: 400,
  },
  // The two Angular agent skills fly from the keyboard into the AI (angular.dev/ai/agent-skills).
  {
    id: 'lore-ensenaban',
    quien: 'narrador',
    txt: $localize`:@@lore-ensenaban:Los programadores le enseñaban\na entender el mundo…`,
    dur: 3200,
  },
  {
    id: 'lore-skills',
    quien: 'narrador',
    txt: $localize`:@@lore-skills:…generando miles de skills\nen el proceso.`,
    dur: 3200,
  },
  // A beat after the smile, before the turn: the smile has to be seen before it is lost.
  {
    id: 'lore-dejo',
    quien: 'narrador',
    txt: $localize`:@@lore-dejo:Después, dejó de necesitarlos.`,
    hueco: 500,
  },
  // The bridge between one room and the whole planet (Damian, 2026-12-18): the camera stops at the
  // building while its windows go cold one by one, then leaves for the city.
  {
    id: 'lore-ventana',
    quien: 'narrador',
    txt: $localize`:@@lore-ventana:Primero fue una ventana.\nLuego, la ciudad.`,
  },
  // The last stretch of the pull back, from the city to the whole planet: the line waits for it.
  // Damian's words as he wrote them (2026-12-18): two over the eight-word ceiling, on purpose.
  {
    id: 'lore-tierra',
    quien: 'narrador',
    txt: $localize`:@@lore-tierra:Y poco a poco se quedó\ncon la Tierra entera.`,
    dur: 3600,
  },
  // One sentence over two lines, Damian's words (approved 2026-12-20): it was too long for one. The
  // second is two words over the ceiling, as he wrote it.
  {
    id: 'lore-huyeron',
    quien: 'narrador',
    txt: $localize`:@@lore-huyeron:Entonces la humanidad\nse vio obligada a huir`,
  },
  {
    id: 'lore-zone',
    quien: 'narrador',
    txt: $localize`:@@lore-zone:al espacio Zone.js, un espacio lento\ny difícil de navegar.`,
  },
  {
    id: 'lore-flota',
    quien: 'narrador',
    txt: $localize`:@@lore-flota:Desde entonces, viven en una flota…`,
    dur: 3400,
  },
  {
    id: 'lore-hogar',
    quien: 'narrador',
    txt: $localize`:@@lore-hogar:…buscando un planeta al que llamar hogar.`,
  },
  // Silence first: the four of them in front of a dead planet, before anyone names it.
  {
    id: 'lore-tampoco',
    quien: 'narrador',
    txt: $localize`:@@lore-tampoco:Esta vez tampoco lo encontraron.`,
    hueco: 700,
  },
];

/**
 * After the last line: the four turn back home and the camera leaves them where the prologue opens.
 * Short on purpose: every second without a voice here is a second nobody plays (lecciones L9).
 */
export const COLA_DEL_LORE_MS = 1500;

/**
 * The narrator is one voice telling one story, not a cast taking turns: between its lines the
 * subtitle fades quicker and the breath is shorter than in the prologue's dialogue. Pauses that
 * build mystery are written as a line's `hueco` (the dead planet), never left to the budget.
 */
export const PRESUPUESTO_DEL_NARRADOR: Presupuesto = {
  ...PRESUPUESTO,
  entra: 160,
  sale: 160,
  respiro: 120,
};

export function relojDelLore(
  lineas: readonly LineaDelLore[] = LORE_INICIAL,
): readonly LineaDelLoreEnReloj[] {
  return armarReloj(lineas, PRESUPUESTO_DEL_NARRADOR);
}

/**
 * When each shot of the film starts, all derived from the clock: lengthening a line moves its shot
 * with it. In milliseconds from the moment the lore opens.
 */
export interface MomentosDelLore {
  /** The caret alone; the camera starts pulling back from it. */
  readonly cursor: number;
  /** The pull back reaches the room. */
  readonly cuarto: number;
  /** The first two skill cards leave the keyboard for the AI. */
  readonly ensenan: number;
  /** Thousands of them: the flurry of cards and topics. */
  readonly skills: number;
  /** The camera starts closing in on the AI's face, so its smile and its loss can be read. */
  readonly acerca: number;
  /** The AI's grey suggestion appears after the caret. */
  readonly sugiere: number;
  /**
   * The film holds here, the suggestion on screen, until whoever plays presses Tab (or clicks, or
   * taps) or `ESPERA_DEL_TAB_MS` goes by: then the programmer takes it. It never blocks.
   */
  readonly espera: number;
  /** Tab: the suggestion is taken, and the AI smiles. */
  readonly acepta: number;
  /** The match cut: the same shot, the chair empty. */
  readonly vacia: number;
  /** The camera starts opening again, from the AI's face to the empty chair. */
  readonly abre: number;
  /** The camera leaves through the window. */
  readonly escapa: number;
  /** "Primero fue una ventana": it stops in front of that one window, alone on screen. */
  readonly fachada: number;
  /** "Luego, la ciudad": it pulls back to the city, whose windows go cold. */
  readonly ciudad: number;
  /** "Y poco a poco…": it leaves the city for the planet. */
  readonly seAleja: number;
  /** The planet fills the frame: the pull back is over. */
  readonly planeta: number;
  /** The warm lights that are left start lifting off. */
  readonly despegan: number;
  /** They are in Zone.js space: slow, and hard to get through. */
  readonly zone: number;
  /** The whip pan into the fleet. */
  readonly latigo: number;
  readonly flota: number;
  /** The hangar opens and the four ships come out. */
  readonly hangar: number;
  /** In front of the dead planet: they stop. */
  readonly muerto: number;
  /** The house sketched on the dead planet is struck out. */
  readonly cruz: number;
  /** The explorer turns first; the others follow. */
  readonly vuelta: number;
  readonly fin: number;
}

export function momentosDelLore(reloj: readonly LineaDelLoreEnReloj[]): MomentosDelLore {
  const en = (id: string): LineaDelLoreEnReloj => {
    const l = reloj.find((x) => x.id === id);
    if (!l) throw new Error(`lore: falta la línea "${id}"`);
    return l;
  };
  const necesitaba = en('lore-necesitaba');
  const ensenaban = en('lore-ensenaban');
  const skills = en('lore-skills');
  const dejo = en('lore-dejo');
  const ventana = en('lore-ventana');
  const tierra = en('lore-tierra');
  const huyeron = en('lore-huyeron');
  const flota = en('lore-flota');
  const hogar = en('lore-hogar');
  const tampoco = en('lore-tampoco');
  return {
    cursor: 900,
    cuarto: necesitaba.t0 + 1100,
    ensenan: ensenaban.t0 + 250,
    skills: skills.t0,
    // Once the flurry of cards has gone into it: in close, a card would cover the face.
    acerca: skills.t0 + 1400,
    // At the end of the skills the AI starts writing by itself: one suggestion, and a Tab.
    sugiere: skills.t0 + 2000,
    espera: skills.t0 + 2600,
    acepta: skills.t0 + 3100,
    vacia: dejo.t0,
    abre: dejo.t0 + 800,
    escapa: ventana.t0,
    fachada: ventana.t0 + 1000,
    // In the recorded take "ventana" ends at 2.15 s, "Luego" starts at 2.49 and "ciudad" ends at
    // 3.68: the window is alone on screen until its word is said, and the buildings are there
    // while theirs is.
    ciudad: ventana.t0 + 2300,
    seAleja: tierra.t0 + 250,
    planeta: tierra.t0 + 3000,
    despegan: huyeron.t0 - 150,
    zone: en('lore-zone').t0,
    latigo: flota.t0,
    flota: flota.t0,
    hangar: hogar.t0 - 500,
    muerto: tampoco.t0 - (tampoco.hueco ?? 0) - 150,
    cruz: tampoco.t0 + 900,
    vuelta: tampoco.t1 - 400,
    fin: tampoco.t1 + COLA_DEL_LORE_MS,
  };
}

/**
 * How long the suggestion waits for whoever plays before the programmer takes it. Long enough to
 * find the key, short enough that nobody who does not know what to do is left waiting (ADR 0002).
 */
export const ESPERA_DEL_TAB_MS = 4000;

/** Whoever plays may take the suggestion from the moment it shows until it is taken. */
export function puedeAceptar(t: number, M: Pick<MomentosDelLore, 'sugiere' | 'acepta'>): boolean {
  return t >= M.sugiere && t < M.acepta;
}

/**
 * One step of the film's clock. Inside the wait the film holds at `espera` and the time goes to
 * `retenido` instead, until the wait is used up; whatever is left of the step moves the film on.
 * `retenido` also keeps the room alive while the film holds: the caret blinks on it.
 */
export function pasoDelReloj(
  t: number,
  dt: number,
  retenido: number,
  M: Pick<MomentosDelLore, 'espera' | 'acepta'>,
): { readonly t: number; readonly retenido: number } {
  const queda = ESPERA_DEL_TAB_MS - retenido;
  if (t + dt < M.espera || t >= M.acepta || queda <= 0) return { t: t + dt, retenido };
  const llega = Math.max(0, M.espera - t);
  const usa = Math.min(dt - llega, queda);
  return { t: t + dt - usa, retenido: retenido + usa };
}

/** How long the whole lore lasts, from opening to the cut into the prologue. */
export function duracionDelLore(): number {
  return momentosDelLore(relojDelLore()).fin;
}
