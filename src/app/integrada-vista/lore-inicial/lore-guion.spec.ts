import { REGLAS_DE_LINEA, problemasDeLinea } from '../../libs/guion';
import { armarReloj } from '../prologo-guion';
import {
  COLA_DEL_LORE_MS,
  ESPERA_DEL_TAB_MS,
  LORE_INICIAL,
  duracionDelLore,
  momentosDelLore,
  pasoDelReloj,
  puedeAceptar,
  relojDelLore,
} from './lore-guion';

/**
 * The only lines allowed past the word ceiling, and by how much: Damian wrote them this way
 * (2026-12-18 and 2026-12-20). Any other line over the ceiling still fails.
 */
const CON_PALABRAS_DE_MAS: Readonly<Record<string, number>> = {
  'lore-tierra': 10,
  'lore-zone': 10,
};

/** The narrator's lines as Damian approved them (2026-12-18, the flight on 2026-12-20); only the line breaks are ours. */
const APROBADAS = [
  'Al principio, la IA necesitaba a los programadores.',
  'Los programadores le enseñaban a entender el mundo…',
  '…generando miles de skills en el proceso.',
  'Después, dejó de necesitarlos.',
  'Primero fue una ventana. Luego, la ciudad.',
  'Y poco a poco se quedó con la Tierra entera.',
  'Entonces la humanidad se vio obligada a huir',
  'al espacio Zone.js, un espacio lento y difícil de navegar.',
  'Desde entonces, viven en una flota…',
  '…buscando un planeta al que llamar hogar.',
  'Esta vez tampoco lo encontraron.',
];

describe('lore-guion', () => {
  it('says exactly the approved lines, in order', () => {
    expect(LORE_INICIAL.map((l) => l.txt.replace(/\n/g, ' '))).toEqual(APROBADAS);
  });

  it('every line keeps the rules of a line on screen, but for its one approved exception', () => {
    for (const l of LORE_INICIAL) {
      const permitidas = CON_PALABRAS_DE_MAS[l.id];
      const excepcion =
        permitidas && `${permitidas} palabras, el techo es ${REGLAS_DE_LINEA.palabras}`;
      expect(
        problemasDeLinea(l.txt).filter((p) => p !== excepcion),
        l.id,
      ).toEqual([]);
    }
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
      M.acerca,
      M.sugiere,
      M.espera,
      M.acepta,
      M.vacia,
      M.abre,
      M.escapa,
      M.fachada,
      M.ciudad,
      M.seAleja,
      M.planeta,
      M.despegan,
      M.zone,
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

  describe('the first Tab', () => {
    const M = momentosDelLore(relojDelLore());
    const correr = (desde: number, hasta: number, dt = 16): { t: number; retenido: number } => {
      let e = { t: desde, retenido: 0 };
      for (let real = 0; real < hasta; real += dt) e = pasoDelReloj(e.t, dt, e.retenido, M);
      return e;
    };

    it('the film holds on the suggestion while it waits for whoever plays', () => {
      const e = correr(M.espera - 500, 2500);
      expect(e.t).toBe(M.espera);
      expect(e.retenido).toBeGreaterThan(1900);
    });

    it('never blocks: past the wait, the programmer takes it and the film goes on', () => {
      const e = correr(M.espera - 500, ESPERA_DEL_TAB_MS + 2000);
      expect(e.retenido).toBe(ESPERA_DEL_TAB_MS);
      expect(e.t).toBeGreaterThan(M.acepta);
    });

    it('the wait adds at most its length to the film', () => {
      const e = correr(0, duracionDelLore() + ESPERA_DEL_TAB_MS);
      expect(e.t).toBeGreaterThanOrEqual(duracionDelLore());
    });

    it('does not hold a film that starts past the suggestion', () => {
      expect(pasoDelReloj(M.acepta, 16, 0, M)).toEqual({ t: M.acepta + 16, retenido: 0 });
    });

    it('whoever plays can take it only while it is on screen', () => {
      expect(puedeAceptar(M.sugiere - 1, M)).toBe(false);
      expect(puedeAceptar(M.sugiere, M)).toBe(true);
      expect(puedeAceptar(M.espera, M)).toBe(true);
      expect(puedeAceptar(M.acepta, M)).toBe(false);
    });

    it('the Tab lands inside the narrator line about the skills, so no line is cut short', () => {
      const skills = relojDelLore().find((l) => l.id === 'lore-skills')!;
      expect(M.sugiere).toBeGreaterThan(skills.t0);
      expect(M.acepta).toBeLessThan(skills.t1);
    });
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
