import { signalsRoutesTree } from '../signals/signals-routes-tree';
import { problemasDeLinea } from '../libs/guion';
import { GUION_DEL_VIAJE, type GuionDeLaPagina, type LineaDeLaHoja } from './guion-del-viaje';

/** Every line of a page, in the order it can be said. */
const lineasDe = (g: GuionDeLaPagina): LineaDeLaHoja[] =>
  [g.llegada, g.toca, g.mira, g.desafio, g.resuelta].filter((l) => l !== undefined);
import { paginasDeEtapa } from './viaje';

describe('GUION_DEL_VIAJE', () => {
  const ids = signalsRoutesTree.flatMap((concepto) =>
    paginasDeEtapa(Number(concepto.path), concepto.subLevels ?? []).map((p) => p.id),
  );

  it('toda página del viaje tiene su llegada y su resuelta', () => {
    expect(ids.length).toBeGreaterThan(30);
    expect(ids.filter((id) => !GUION_DEL_VIAJE[id])).toEqual([]);
  });

  it('no guarda líneas de páginas que ya no existen', () => {
    expect(Object.keys(GUION_DEL_VIAJE).filter((id) => !ids.includes(id))).toEqual([]);
  });

  /**
   * Lines Damian approved word for word over a rule (D-91): they stay as approved until he changes
   * them, and only for the rule written here.
   */
  const APROBADAS_ASI: Readonly<Record<string, string>> = {
    // Approved on 2026-12-21 with nine words; the eight-word version is his call.
    'Solo la billetera se escribe.\nLas otras, se leen.': '9 palabras, el techo es 8',
  };

  it('cada línea sigue las reglas del guion', () => {
    const problemas = Object.entries(GUION_DEL_VIAJE).flatMap(([id, g]) =>
      lineasDe(g).flatMap((l) =>
        problemasDeLinea(l.txt)
          .filter((p) => APROBADAS_ASI[l.txt] !== p)
          .map((p) => `${id}: ${p}`),
      ),
    );
    expect(problemas).toEqual([]);
  });

  it('ningún texto se repite: la caja de diálogo reconoce cada línea por su texto', () => {
    const textos = Object.values(GUION_DEL_VIAJE).flatMap((g) => lineasDe(g).map((l) => l.txt));
    expect(textos.filter((t, i) => textos.indexOf(t) !== i)).toEqual([]);
  });

  it('a page is a conversation, not a monologue: besides Angie, at least two voices talk', () => {
    const solas = Object.entries(GUION_DEL_VIAJE).filter(
      ([, g]) =>
        new Set(
          lineasDe(g)
            .filter((l) => l.quien !== 'mascota')
            .map((l) => l.quien),
        ).size < 2,
    );
    expect(solas.map(([id]) => id)).toEqual([]);
  });

  it('where Angie guides, she says both what to touch and what to look at', () => {
    const conGuia = Object.entries(GUION_DEL_VIAJE).filter(([, g]) => g.toca || g.mira);
    expect(conGuia.length).toBeGreaterThanOrEqual(7);
    const cojas = conGuia.filter(
      ([, g]) => g.toca?.quien !== 'mascota' || g.mira?.quien !== 'mascota' || !g.desafio,
    );
    expect(cojas.map(([id]) => id)).toEqual([]);
  });
});
