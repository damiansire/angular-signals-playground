import { effect, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  BALANZAS,
  acarrear,
  alCostado,
  balanzasDe,
  islasDe,
  loQueHayQueVer,
  pesasDe,
  type PesaSuelta,
  type Valor,
} from './balanzas';
import { SIN_MANDO, conElCamino, enElCamino, naveEn, volar, type Nave } from './vuelo-fisica';
import { luzDeLaCresta, tramoDe } from './vuelo-mundo';

const DT = 1 / 60;

describe('what each scale answers, in Angular', () => {
  /** How many times who reads the signal of a scale runs again when a weight gets there. */
  const avisos = (cual: number, pesa: number): number => {
    const { inicial, equal, pesas } = BALANZAS[cual];
    const caja = equal ? signal<Valor>(inicial(), { equal }) : signal<Valor>(inicial());
    let veces = -1;
    TestBed.runInInjectionContext(() =>
      effect(() => {
        caja();
        veces++;
      }),
    );
    TestBed.tick();
    caja.set(pesas[pesa].valor());
    TestBed.tick();
    return veces;
  };

  it('seven again: nobody knows', () => expect(avisos(0, 0)).toBe(0));
  it('another number: everybody knows', () => expect(avisos(0, 1)).toBe(1));
  it('the coordinates copied look the same and are not: everybody knows', () =>
    expect(avisos(1, 0)).toBe(1));
  it('with its own `equal`, the same place is the same: nobody knows', () =>
    expect(avisos(2, 0)).toBe(0));
  it('and another place still is another: everybody knows', () => expect(avisos(2, 1)).toBe(1));
});

/** What the talk lasts in Spanish, and shorter and longer ones: the English one has its own clock. */
const CHARLAS = [33_193, 23_000, 26_000, 29_000, 37_000];

for (const [charla, vertical] of CHARLAS.flatMap((c) => [[c, false] as const, [c, true] as const]))
  describe(`on the way of a talk of ${charla} ms, on ${vertical ? 'an upright' : 'a wide'} screen`, () => {
    const mundo = tramoDe(charla, vertical, true);
    const { camino } = mundo;
    const islas = islasDe(BALANZAS, camino, luzDeLaCresta);

    /** Follows the lights at full speed, `cuanto` over them, and tells what happened with the weights. */
    const seguirLasLuces = (
      cuanto: number | ((avance: number) => number) = 0,
    ): { puestas: number[]; pesas: PesaSuelta[]; n: Nave } => {
      const pesas = pesasDe(BALANZAS, islas, camino);
      const encimaEn = typeof cuanto === 'number' ? () => cuanto : cuanto;
      const sale = alCostado(camino, 2, encimaEn(2));
      const n = naveEn(sale.x, sale.y, mundo);
      const puestas: number[] = [];
      for (let t = 0; t < 60; t += DT) {
        const { avance } = enElCamino(camino, n.x, n.y);
        const va = alCostado(
          camino,
          Math.min(camino.length - 1, Math.floor(avance) + 2),
          encimaEn(avance),
        );
        const dx = va.x - n.x;
        const dy = va.y - n.y;
        const d = Math.hypot(dx, dy) || 1;
        volar(n, { x: dx / d, y: dy / d }, mundo, DT);
        const puesta = acarrear(pesas, islas, n, avance, DT);
        if (puesta) puestas.push(pesas.indexOf(puesta));
        if (avance > camino.length - 8) break;
      }
      return { puestas, pesas, n };
    };

    it('who follows the lights takes one weight to each scale, in order', () => {
      expect(seguirLasLuces().puestas).toEqual([0, 2, 3]);
    });

    it('cutting the turns, over the lights or under them, takes the same ones', () => {
      for (const encima of [-250, 330]) expect(seguirLasLuces(encima).puestas).toEqual([0, 2, 3]);
    });

    it('following Angie with the arrows, and slow to correct, takes the same ones', () => {
      for (const cada of [3, 18, 30]) {
        const pesas = pesasDe(BALANZAS, islas, camino);
        const n = naveEn(camino[2].x, camino[2].y, mundo);
        const puestas: number[] = [];
        let mando = SIN_MANDO;
        for (let paso = 0; paso * DT < 90; paso++) {
          const { avance } = enElCamino(camino, n.x, n.y);
          if (avance > camino.length - 8) break;
          if (paso % cada === 0) {
            const angie = camino[Math.round(avance + 1.7)];
            const flecha = (d: number): number => (Math.abs(d) > 90 ? Math.sign(d) : 0);
            const [x, y] = [flecha(angie.x - n.x), flecha(angie.y - n.y)];
            const largo = Math.hypot(x, y) || 1;
            mando = { x: x / largo, y: y / largo };
          }
          // With all the push of the lights, which is when there is the least time.
          n.impulso = 1;
          volar(n, conElCamino(mando, n, camino), mundo, DT);
          const puesta = acarrear(pesas, islas, n, avance, DT);
          if (puesta) puestas.push(pesas.indexOf(puesta));
        }
        expect(puestas).toEqual([0, 2, 3]);
      }
    });

    it('going for the other ones: coming back to the way, they get to the scale', () => {
      const subeEn = (avance: number): number => {
        const cual = islas.findIndex(({ luz }) => avance > luz - 9 && avance < luz - 4);
        return BALANZAS[cual]?.pesas[1]?.encima ?? 0;
      };
      expect(seguirLasLuces(subeEn).puestas).toEqual([1, 2, 4]);
    });

    it('a weight comes back to its place, to try again', () => {
      const { pesas, n } = seguirLasLuces();
      for (let t = 0; t < 4; t += DT) acarrear(pesas, islas, n, camino.length, DT);
      for (const p of pesas) {
        expect(p.estado).toBe('espera');
        expect([p.x, p.y]).toEqual([p.casa.x, p.casa.y]);
      }
      expect(n.lastre).toBeLessThan(0.01);
    });

    it('stopping with a weight, it hangs still under the ship', () => {
      const pesas = pesasDe(BALANZAS, islas, camino);
      const luz = camino[islas[0].luz - 5];
      const n = naveEn(luz.x, luz.y, mundo);
      n.vx = 700;
      for (let t = 0; t < 6; t += DT) {
        volar(n, SIN_MANDO, mundo, DT);
        acarrear(pesas, islas, n, enElCamino(camino, n.x, n.y).avance, DT);
      }
      expect(pesas[0].estado).toBe('cuelga');
      expect(pesas[0].x).toBeCloseTo(n.x, 3);
      expect(pesas[0].angulo).toBeCloseTo(0, 2);
    });

    it('its ground does not cut the way, and the camera looks at it only close by', () => {
      for (const isla of islas) {
        for (const p of camino.slice(isla.luz - 1, isla.luz + 2))
          expect(isla.y - p.y).toBeGreaterThan(240);
        expect(loQueHayQueVer(islas, naveEn(isla.x, isla.y - 350, mundo))?.cuanto).toBe(1);
      }
      expect(loQueHayQueVer(islas, naveEn(camino[0].x, camino[0].y, mundo))).toBeNull();
    });
  });

it('only the trip to the twin planets has scales', () => {
  expect([2, 3, 4].map((d) => balanzasDe(d).length)).toEqual([0, 0, 3]);
});
