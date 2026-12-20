import { problemasDeLinea } from '../libs/guion';
import { GUION_DEL_MANUAL, guionDelManual, idDeLineaDelManual } from './guion-del-manual';
import { GUION_DEL_VIAJE } from './guion-del-viaje';
import { PAGINAS_DEL_MANUAL } from './manual-de-a-bordo';

describe('GUION_DEL_MANUAL', () => {
  const ids = PAGINAS_DEL_MANUAL.map((p) => p.id);
  const lineas = Object.entries(GUION_DEL_MANUAL).flatMap(([pagina, momentos]) =>
    Object.entries(momentos).flatMap(([momento, ls]) => ls.map((l) => ({ pagina, momento, l }))),
  );

  it('cada página del manual habla al abrirse y cuando falla', () => {
    for (const id of ids) {
      expect(guionDelManual(id, 'abre').length, id).toBeGreaterThan(0);
      expect(guionDelManual(id, 'falla').length, id).toBeGreaterThan(0);
    }
  });

  it('no guarda líneas de páginas que ya no existen', () => {
    expect(Object.keys(GUION_DEL_MANUAL).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('una página sin guion no dice nada', () => {
    expect(guionDelManual('signals-tree', 'abre')).toEqual([]);
  });

  it('cada línea sigue las reglas del guion', () => {
    const problemas = lineas.flatMap(({ pagina, momento, l }) =>
      problemasDeLinea(l.txt).map((p) => `${pagina}/${momento}: ${p}`),
    );
    expect(problemas).toEqual([]);
  });

  it('ningún texto se repite, tampoco con el viaje: la caja reconoce cada línea por su texto', () => {
    const viaje = Object.values(GUION_DEL_VIAJE).flatMap((g) => [g.llegada.txt, g.resuelta.txt]);
    const textos = [...lineas.map(({ l }) => l.txt), ...viaje];
    expect(textos.filter((t, i) => textos.indexOf(t) !== i)).toEqual([]);
  });

  it('la novata pregunta y las otras le explican: cuando falla, la última línea no es suya', () => {
    for (const id of ids) {
      expect(guionDelManual(id, 'falla').at(-1)?.quien, id).not.toBe('naveB');
    }
  });

  it('cada línea tiene un id propio para su voz', () => {
    const voces = lineas.map(({ pagina, momento, l }) =>
      idDeLineaDelManual(
        pagina,
        momento as 'abre',
        GUION_DEL_MANUAL[pagina][momento as 'abre'].indexOf(l),
      ),
    );
    expect(new Set(voces).size).toBe(voces.length);
    expect(voces[0]).toBe('manual-html-to-tree-abre-1');
  });
});
