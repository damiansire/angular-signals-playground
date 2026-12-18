import { problemasDeLinea } from '../../libs/guion';
import { armarReloj } from '../prologo-guion';
import {
  COLA_DEL_LORE_MS,
  LORE_INICIAL,
  duracionDelLore,
  momentosDelLore,
  relojDelLore,
} from './lore-guion';

/** The narrator's lines as Damian approved them on 2026-12-18; only the line breaks are ours. */
const APROBADAS = [
  'Al principio, la IA necesitaba a los programadores.',
  'Los programadores le enseñaban a entender el mundo…',
  '…generando miles de skills en el proceso.',
  'Después, dejó de necesitarlos.',
  'Y se quedó con la Tierra.',
  'Ellos huyeron al desconocido espacio Zone.js.',
  'Desde entonces, viven en una flota…',
  '…buscando un planeta al que llamar hogar.',
  'Esta vez tampoco lo encontraron.',
];

describe('lore-guion', () => {
  it('says exactly the approved lines, in order', () => {
    expect(LORE_INICIAL.map((l) => l.txt.replace(/\n/g, ' '))).toEqual(APROBADAS);
  });

  it('every line keeps the rules of a line on screen', () => {
    for (const l of LORE_INICIAL) expect(problemasDeLinea(l.txt), l.id).toEqual([]);
  });

  it('the narrator tells it from outside: never "we", so the crew is not speaking', () => {
    for (const l of LORE_INICIAL) {
      expect(l.quien).toBe('narrador');
      expect(l.txt).not.toMatch(/\b(huimos|nosotros|nuestr[oa]s?|vivimos)\b/i);
    }
  });

  it('ids are unique and stable', () => {
    const ids = LORE_INICIAL.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith('lore-'))).toBe(true);
  });

  it('every shot starts in film order, and the film ends after the last line settles', () => {
    const reloj = relojDelLore();
    const M = momentosDelLore(reloj);
    const orden = [
      M.cursor,
      M.cuarto,
      M.ensenan,
      M.skills,
      M.sugiere,
      M.acepta,
      M.vacia,
      M.escapa,
      M.planeta,
      M.despegan,
      M.flota,
      M.hangar,
      M.muerto,
      M.cruz,
      M.vuelta,
      M.fin,
    ];
    for (let i = 1; i < orden.length; i++) expect(orden[i]).toBeGreaterThan(orden[i - 1]);
    expect(M.fin).toBe(reloj[reloj.length - 1].t1 + COLA_DEL_LORE_MS);
  });

  it('the programmer is still there when the AI takes its first suggestion', () => {
    const M = momentosDelLore(relojDelLore());
    expect(M.acepta).toBeLessThan(M.vacia);
  });

  it('stays under 48 s with the narrator voice: it is skippable, but it is before the first challenge', () => {
    expect(duracionDelLore()).toBeLessThan(48_000);
  });

  it('the narrator breathes shorter than the dialogue, but keeps the silence before the dead planet', () => {
    const reloj = relojDelLore();
    const lore = armarReloj(LORE_INICIAL);
    // Same lines, the dialogue's budget: every gap between two lines is longer there.
    for (let i = 1; i < reloj.length; i++) {
      const aqui = reloj[i].t0 - reloj[i - 1].t1;
      const enDialogo = lore[i].t0 - lore[i - 1].t1;
      expect(aqui, reloj[i].id).toBeLessThan(enDialogo);
    }
    const tampoco = reloj.find((l) => l.id === 'lore-tampoco')!;
    const previa = reloj[reloj.indexOf(tampoco) - 1];
    expect(tampoco.t0 - previa.t1).toBeGreaterThanOrEqual(700);
  });

  it('the first word comes soon, and the film does not linger after the last one', () => {
    const reloj = relojDelLore();
    expect(reloj[0].t0).toBeLessThanOrEqual(1300);
    expect(COLA_DEL_LORE_MS).toBeLessThanOrEqual(1600);
  });
});
