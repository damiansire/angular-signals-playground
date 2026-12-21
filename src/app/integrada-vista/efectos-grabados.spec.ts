import { sonido } from '../libs/sonido';
import { EFECTOS_GRABADOS } from './efectos-grabados-indice';
import { bufferDeEfecto, cuantoSuena, EFECTOS_SOSTENIDOS, tocarEfecto } from './efectos-grabados';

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

  it('a sustained recording fired as a hit always gets a short cut', () => {
    for (const cual of EFECTOS_SOSTENIDOS) {
      expect(cuantoSuena(cual)).toBeLessThanOrEqual(1);
      expect(cuantoSuena(cual, { dura: 0.5 })).toBe(0.5);
    }
    // A short one-shot keeps its whole recording unless the scene asks otherwise.
    expect(cuantoSuena('pop')).toBeNull();
  });

  it('with no sound, a scene keeps its synthesized effect', () => {
    expect(tocarEfecto('pop', {}, null)).toBe(false);
  });

  it('with the effects off nothing plays, and the scene does not fall back to its synthesized one', () => {
    const ctx = new OfflineAudioContext(1, 128, 44100);
    const salida = { ctx: ctx as unknown as AudioContext, salida: ctx.destination };
    const fuentes = vi.spyOn(ctx, 'createBufferSource');
    sonido().alternarEfectos(false);
    try {
      expect(tocarEfecto('choque', {}, salida)).toBe(true);
      expect(fuentes).not.toHaveBeenCalled();
    } finally {
      sonido().alternarEfectos(true);
    }
  });

  it('a recording that is not decoded yet is not played late: the scene uses its own sound', () => {
    const ctx = new OfflineAudioContext(1, 128, 44100);
    expect(bufferDeEfecto('zumbido', ctx)).toBeNull();
    expect(
      tocarEfecto('choque', {}, { ctx: ctx as unknown as AudioContext, salida: ctx.destination }),
    ).toBe(false);
  });
});
