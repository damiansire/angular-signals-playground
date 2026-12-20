import type { LineaDelViaje } from '../components-draw/tripulacion/tripulacion.component';

/** When the crew talks on a page of the manual: as it opens, and when its demo first goes wrong. */
export type MomentoDelManual = 'abre' | 'falla';

/**
 * What the crew says over the manual: Nave B is the newcomer, and the captain and Nave A explain the
 * page to her. A sentence longer than a line allows goes in two lines by the same ship, with the
 * same words (approved by Damian on 2026-12-21). The keys are the ids of `PAGINAS_DEL_MANUAL`.
 */
export const GUION_DEL_MANUAL: Readonly<
  Record<string, Readonly<Record<MomentoDelManual, readonly LineaDelViaje[]>>>
> = {
  'html-to-tree': {
    abre: [
      { quien: 'naveB', txt: '¿Y esto qué es?' },
      { quien: 'naveB', txt: 'Parece un dibujo de cajas.' },
      { quien: 'cap', txt: 'Es la pantalla.' },
      { quien: 'cap', txt: 'Cada tag es una caja\ndentro de otra.' },
    ],
    falla: [
      { quien: 'naveB', txt: '¡Se cayó el título!\nY estaba bien sangrado…' },
      { quien: 'naveA', txt: 'La sangría es para nosotros.' },
      { quien: 'naveA', txt: 'La nave lee los tags.' },
    ],
  },
  'dom-is-alive': {
    abre: [{ quien: 'naveB', txt: 'Quiero prender la luz de estado.' }],
    falla: [
      { quien: 'naveB', txt: 'Escribí «activo»…\ny se lo puse al título.' },
      { quien: 'naveA', txt: 'Le apuntaste al nodo equivocado.\nMira el hilo.' },
    ],
  },
  'dom-to-pixel': {
    abre: [
      { quien: 'naveB', txt: 'Si la nave se mueve,' },
      { quien: 'naveB', txt: '¿la pantalla se redibuja entera?' },
    ],
    falla: [
      { quien: 'naveB', txt: '¡Va a los tirones!' },
      { quien: 'cap', txt: 'Con left, la pantalla\nmide todo de nuevo.' },
      { quien: 'cap', txt: 'Prueba otra.' },
    ],
  },
  'manual-sync-pain': {
    abre: [{ quien: 'cap', txt: 'Cada número del panel\nse escribe a mano.' }],
    falla: [
      { quien: 'naveB', txt: 'Sumé, y el panel\nsigue diciendo que sí…' },
      { quien: 'naveA', txt: 'Te olvidaste dos lugares.' },
      { quien: 'naveA', txt: 'A mano siempre se olvida alguno.' },
    ],
  },
  'old-change-detection': {
    abre: [
      { quien: 'naveB', txt: '¿Quién revisa que la pantalla\nesté al día?' },
      { quien: 'cap', txt: 'Zone.js.' },
      { quien: 'cap', txt: 'Revisa todo el árbol\ndespués de cada evento.' },
    ],
    falla: [
      { quien: 'naveB', txt: 'No revisó nada. ¿Por qué?' },
      { quien: 'naveA', txt: 'requestIdleCallback no está parcheado.\nZone.js no lo ve.' },
    ],
  },
};

/** The lines of a moment of a page; none for a page without a script (the tree of Signal Space). */
export function guionDelManual(
  pagina: string,
  momento: MomentoDelManual,
): readonly LineaDelViaje[] {
  return GUION_DEL_MANUAL[pagina]?.[momento] ?? [];
}

/** The id of a line, for its recorded voice. Unique in the whole app. */
export function idDeLineaDelManual(pagina: string, momento: MomentoDelManual, i: number): string {
  return `manual-${pagina}-${momento}-${i + 1}`;
}
