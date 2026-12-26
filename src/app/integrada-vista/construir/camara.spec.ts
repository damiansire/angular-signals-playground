import { MUESTRAS, ZONA_DE_LAS_OBRAS, tocaLasObras } from '../../libs/lo-construido';
import { RADIO } from '../base/base-escena';
import { cercaPara, giroHacia, primerLugar, vistaDe } from './camara';
import { lugarEn, punto } from './vista';

const PANTALLAS = [
  { ancho: 1600, alto: 765 },
  { ancho: 3440, alto: 1190 },
  { ancho: 390, alto: 716 },
  { ancho: 844, alto: 270 },
];

describe('the camera over the planet being built', () => {
  for (const visor of PANTALLAS)
    describe(`${visor.ancho}×${visor.alto}`, () => {
      it('from far away the whole planet fits, with what stands on it', () => {
        const v = vistaDe({ cerca: 0, giro: 0 }, visor);
        const r = (RADIO + 250) * v.s;
        expect(v.cy - r).toBeGreaterThan(0);
        expect(v.cy + r).toBeLessThan(visor.alto);
        expect(2 * r).toBeLessThan(visor.ancho);
      });

      it('opens over free ground, with the last building still in sight', () => {
        const lugar = primerLugar(visor);
        expect(tocaLasObras(lugar)).toBe(false);
        const v = vistaDe({ cerca: 1, giro: giroHacia(lugar) }, visor);
        const [x, y] = punto(v, ZONA_DE_LAS_OBRAS.hasta, 0);
        expect(x).toBeGreaterThan(0);
        expect(y).toBeLessThan(visor.alto);
      });

      it('two fingers leave the planet at the size they ask for', () => {
        const v = vistaDe({ cerca: 0.4, giro: 1 }, visor);
        expect(cercaPara(v.s, visor)).toBeCloseTo(0.4, 6);
        expect(cercaPara(v.s * 100, visor)).toBe(1);
      });
    });

  it('a point of the screen is the same place it was drawn at', () => {
    const v = vistaDe({ cerca: 1, giro: 2.2 }, PANTALLAS[0]);
    const lugar = lugarEn(v, ...punto(v, MUESTRAS - 4, 73));
    expect(lugar.i).toBeCloseTo(MUESTRAS - 4, 6);
    expect(lugar.h).toBeCloseTo(73, 6);
  });
});
