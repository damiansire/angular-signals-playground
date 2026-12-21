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
      { quien: 'naveB', txt: $localize`:@@manual-html-to-tree-abre-1:¿Y esto qué es?` },
      { quien: 'naveB', txt: $localize`:@@manual-html-to-tree-abre-2:Parece un dibujo de cajas.` },
      { quien: 'cap', txt: $localize`:@@manual-html-to-tree-abre-3:Es la pantalla.` },
      {
        quien: 'cap',
        txt: $localize`:@@manual-html-to-tree-abre-4:Cada tag es una caja\ndentro de otra.`,
      },
    ],
    falla: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-html-to-tree-falla-1:¡Se cayó el título!\nY estaba bien sangrado…`,
      },
      {
        quien: 'naveA',
        txt: $localize`:@@manual-html-to-tree-falla-2:La sangría es para nosotros.`,
      },
      { quien: 'naveA', txt: $localize`:@@manual-html-to-tree-falla-3:La nave lee los tags.` },
    ],
  },
  'dom-is-alive': {
    abre: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-dom-is-alive-abre-1:Quiero prender la luz de estado.`,
      },
    ],
    falla: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-dom-is-alive-falla-1:Escribí «activo»…\ny se lo puse al título.`,
      },
      {
        quien: 'naveA',
        txt: $localize`:@@manual-dom-is-alive-falla-2:Le apuntaste al nodo equivocado.\nMira el hilo.`,
      },
    ],
  },
  'dom-to-pixel': {
    abre: [
      { quien: 'naveB', txt: $localize`:@@manual-dom-to-pixel-abre-1:Si la nave se mueve,` },
      {
        quien: 'naveB',
        txt: $localize`:@@manual-dom-to-pixel-abre-2:¿la pantalla se redibuja entera?`,
      },
    ],
    falla: [
      { quien: 'naveB', txt: $localize`:@@manual-dom-to-pixel-falla-1:¡Va a los tirones!` },
      {
        quien: 'cap',
        txt: $localize`:@@manual-dom-to-pixel-falla-2:Con left, la pantalla\nmide todo de nuevo.`,
      },
      { quien: 'cap', txt: $localize`:@@manual-dom-to-pixel-falla-3:Prueba otra.` },
    ],
  },
  'manual-sync-pain': {
    abre: [
      {
        quien: 'cap',
        txt: $localize`:@@manual-manual-sync-pain-abre-1:Cada número del panel\nse escribe a mano.`,
      },
    ],
    falla: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-manual-sync-pain-falla-1:Sumé, y el panel\nsigue diciendo que sí…`,
      },
      {
        quien: 'naveA',
        txt: $localize`:@@manual-manual-sync-pain-falla-2:Te olvidaste dos lugares.`,
      },
      {
        quien: 'naveA',
        txt: $localize`:@@manual-manual-sync-pain-falla-3:A mano siempre se olvida alguno.`,
      },
    ],
  },
  'old-change-detection': {
    abre: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-old-change-detection-abre-1:¿Quién revisa que la pantalla\nesté al día?`,
      },
      { quien: 'cap', txt: $localize`:@@manual-old-change-detection-abre-2:Zone.js.` },
      {
        quien: 'cap',
        txt: $localize`:@@manual-old-change-detection-abre-3:Revisa todo el árbol\ndespués de cada evento.`,
      },
    ],
    falla: [
      {
        quien: 'naveB',
        txt: $localize`:@@manual-old-change-detection-falla-1:No revisó nada. ¿Por qué?`,
      },
      {
        quien: 'naveA',
        txt: $localize`:@@manual-old-change-detection-falla-2:requestIdleCallback no está parcheado.\nZone.js no lo ve.`,
      },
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
