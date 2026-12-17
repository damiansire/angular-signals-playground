import { problemasDeLinea } from '../../libs/guion';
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
});
