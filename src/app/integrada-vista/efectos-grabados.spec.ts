import { EFECTOS_GRABADOS } from './efectos-grabados-indice';
import { bufferDeEfecto, tocarEfecto } from './efectos-grabados';

describe('efectos grabados', () => {
  it('every effect points to a cut of its own, at a sensible volume', () => {
    const rutas = new Set<string>();
    for (const [cual, { ruta, volumen }] of Object.entries(EFECTOS_GRABADOS)) {
      expect(ruta).toMatch(new RegExp(`^efectos/${cual}\\.[0-9a-f]{8}\\.mp3$`));
      expect(volumen).toBeGreaterThan(0);
      expect(volumen).toBeLessThanOrEqual(1);
      rutas.add(ruta);
    }
    expect(rutas.size).toBe(Object.keys(EFECTOS_GRABADOS).length);
  });

  it('with no sound, a scene keeps its synthesized effect', () => {
    expect(tocarEfecto('pop', {}, null)).toBe(false);
  });

  it('a recording that is not decoded yet is not played late: the scene uses its own sound', () => {
    const ctx = new OfflineAudioContext(1, 128, 44100);
    expect(bufferDeEfecto('zumbido', ctx)).toBeNull();
    expect(
      tocarEfecto('choque', {}, { ctx: ctx as unknown as AudioContext, salida: ctx.destination }),
    ).toBe(false);
  });
});
