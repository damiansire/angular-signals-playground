import { CARAS_DE_ANGIE, caraDeAngie } from './caras-de-angie';
import { CINEMATICAS } from './cinematicas/cinematicas-datos';
import { GUION } from './prologo-guion';

describe('las caras de Angie', () => {
  const lineas = [...GUION, ...CINEMATICAS.flatMap((c) => c.lineas)];

  it('cada cara es de una línea que existe y que dice Angie: un id viejo no avisaría', () => {
    for (const id of Object.keys(CARAS_DE_ANGIE)) {
      const linea = lineas.find((l) => l.id === id);
      expect(linea, id).toBeDefined();
      expect(linea?.quien, id).toBe('mascota');
    }
  });

  it('una línea sin cara es neutral', () => {
    expect(caraDeAngie('orden-caos-es-orden')).toBe('neutral');
  });

  it('"No puedo intervenir con ustedes" se dice con las palmas abiertas', () => {
    const linea = GUION.find((l) => l.txt === 'No puedo intervenir con ustedes.');
    expect(caraDeAngie(linea!.id)).toBe('no_intervenir');
  });

  it('mientras transmite la exploradora, Angie escucha en silencio', () => {
    expect(caraDeAngie('c10-no-termino')).toBe('silencio');
  });
});
