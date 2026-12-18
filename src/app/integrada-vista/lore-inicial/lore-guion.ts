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
    txt: 'Al principio, la IA necesitaba\na los programadores.',
    hueco: 400,
  },
  // The two Angular agent skills fly from the keyboard into the AI (angular.dev/ai/agent-skills).
  {
    id: 'lore-ensenaban',
    quien: 'narrador',
    txt: 'Los programadores le enseñaban\na entender el mundo…',
    dur: 3200,
  },
  {
    id: 'lore-skills',
    quien: 'narrador',
    txt: '…generando miles de skills\nen el proceso.',
    dur: 3200,
  },
  { id: 'lore-dejo', quien: 'narrador', txt: 'Después, dejó de necesitarlos.' },
  // The longest pull back of the film, from a room to the whole planet: the line waits for it.
  { id: 'lore-tierra', quien: 'narrador', txt: 'Y se quedó con la Tierra.', dur: 3600 },
  { id: 'lore-huyeron', quien: 'narrador', txt: 'Ellos huyeron al desconocido\nespacio Zone.js.' },
  { id: 'lore-flota', quien: 'narrador', txt: 'Desde entonces, viven en una flota…', dur: 3400 },
  { id: 'lore-hogar', quien: 'narrador', txt: '…buscando un planeta al que llamar hogar.' },
  // Silence first: the four of them in front of a dead planet, before anyone names it.
  { id: 'lore-tampoco', quien: 'narrador', txt: 'Esta vez tampoco lo encontraron.', hueco: 700 },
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
  /** The AI's grey suggestion appears after the caret. */
  readonly sugiere: number;
  /** Tab: the suggestion is taken, and the AI smiles. */
  readonly acepta: number;
  /** The match cut: the same shot, the chair empty. */
  readonly vacia: number;
  /** The camera leaves through the window, all the way to the planet. */
  readonly escapa: number;
  /** The planet fills the frame: the pull back is over. */
  readonly planeta: number;
  /** The warm lights that are left start lifting off. */
  readonly despegan: number;
  /** The whip pan into the fleet. */
  readonly latigo: number;
  readonly flota: number;
  /** The hangar opens and the four ships come out. */
  readonly hangar: number;
  /** In front of the dead planet: they stop. */
  readonly muerto: number;
  /** The chalk cross on the dead planet. */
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
    // At the end of the skills the AI starts writing by itself: one suggestion, and a Tab.
    sugiere: skills.t0 + 1500,
    acepta: skills.t0 + 2500,
    vacia: dejo.t0,
    escapa: tierra.t0,
    planeta: tierra.t0 + 3300,
    despegan: huyeron.t0 - 150,
    latigo: flota.t0,
    flota: flota.t0,
    hangar: hogar.t0 - 500,
    muerto: tampoco.t0 - (tampoco.hueco ?? 0) - 150,
    cruz: tampoco.t0 + 900,
    vuelta: tampoco.t1 - 400,
    fin: tampoco.t1 + COLA_DEL_LORE_MS,
  };
}

/** How long the whole lore lasts, from opening to the cut into the prologue. */
export function duracionDelLore(): number {
  return momentosDelLore(relojDelLore()).fin;
}
