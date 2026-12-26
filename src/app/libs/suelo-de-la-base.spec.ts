import { MUESTRAS, PASO, type Casa } from './lo-construido';
import {
  NIVEL,
  alturaDelPuente,
  alturaEn,
  cimientosDe,
  lagosDe,
  mismosTrechos,
  plantasDe,
  puentesDe,
  sueloParaVolar,
  type Planta,
} from './suelo-de-la-base';

const casa = (c: number, ancho = 100): Casa => ({ c, ancho, pisos: 1, estilo: 'gema' });
const seguidas = (desde: number, cuantas: number): number[] =>
  Array.from({ length: cuantas }, (_, i) => desde + i);
/** The ground as it was found, but for some stretches: [from, how many, how high]. */
const suelo = (...tramos: (readonly [number, number, number])[]): number[] =>
  Array.from({ length: MUESTRAS }, (_, i) =>
    tramos.reduce((h, [de, n, alto]) => (i >= de && i < de + n ? alto : h), 0),
  );

describe('lo que aparece solo en la base (ADR 0048)', () => {
  describe('the ground', () => {
    it('nobody touched it: flat, and dry', () => {
      expect(alturaEn([], 400)).toBe(0);
      expect(lagosDe([])).toEqual([]);
    });

    it('is a slope between two samples, also around the ring', () => {
      const terreno = suelo([0, 1, 10]);
      expect(alturaEn(terreno, 0.5)).toBe(5);
      expect(alturaEn(terreno, -0.5)).toBe(5);
      expect(alturaEn(terreno, MUESTRAS)).toBe(10);
    });
  });

  describe('the water', () => {
    it('comes in where the ground goes under the level, from shore to shore', () => {
      expect(lagosDe(suelo([400, 20, -40]))).toEqual([{ a: 399, b: 420 }]);
      expect(lagosDe(suelo([400, 20, -40], [500, 10, -20]))).toHaveLength(2);
    });

    it('a dip over the level stays dry, and so does a hole nobody would see', () => {
      expect(lagosDe(suelo([400, 20, NIVEL]))).toEqual([]);
      expect(lagosDe(suelo([400, 3, -40]))).toEqual([]);
    });

    it('a hill far away does not change the shores', () => {
      const antes = lagosDe(suelo([400, 20, -40]));
      expect(mismosTrechos(antes, lagosDe(suelo([400, 20, -60], [700, 20, 90])))).toBe(true);
      expect(mismosTrechos(antes, lagosDe(suelo([400, 21, -40])))).toBe(false);
    });
  });

  describe('the bridge', () => {
    const lago = suelo([400, 30, -40]);

    it('appears where the path crosses the water', () => {
      expect(puentesDe(seguidas(380, 70), lagosDe(lago))).toEqual([{ a: 395, b: 434 }]);
    });

    it('also if the path was there before the lake', () => {
      const camino = seguidas(380, 70);
      expect(puentesDe(camino, lagosDe([]))).toEqual([]);
      expect(puentesDe(camino, lagosDe(lago))).toHaveLength(1);
    });

    it('not with a path that stops at each shore', () => {
      const orillas = [...seguidas(380, 19), ...seguidas(432, 19)];
      expect(puentesDe(orillas, lagosDe(lago))).toEqual([]);
    });

    it('rests on both shores and arches over the water', () => {
      const [puente] = puentesDe(seguidas(380, 70), lagosDe(lago));
      expect(alturaDelPuente(puente, lago, puente.a)).toBe(0);
      expect(alturaDelPuente(puente, lago, puente.b)).toBe(0);
      expect(alturaDelPuente(puente, lago, (puente.a + puente.b) / 2)).toBeGreaterThan(20);
    });
  });

  describe('the stilts', () => {
    it('a house on flat ground does not need them', () => {
      expect(cimientosDe([casa(400)], [])).toEqual([{ c: 400, alto: 0, pilotes: [] }]);
    });

    it('it stands on the highest ground under it, and the rest gets stilts down to its own', () => {
      const [pie] = cimientosDe([casa(400)], suelo([400, 40, 60]));
      expect(pie.alto).toBe(60);
      expect(pie.pilotes.length).toBeGreaterThan(0);
      expect(pie.pilotes.every((p) => p.x < 0 && p.largo === 60)).toBe(true);
    });

    it('over the water its floor stays dry', () => {
      const [pie] = cimientosDe([casa(400)], suelo([350, 100, -60]));
      expect(pie.alto).toBeGreaterThan(NIVEL);
      expect(pie.pilotes.length).toBeGreaterThan(2);
      expect(pie.pilotes.every((p) => p.largo === pie.alto + 60)).toBe(true);
    });
  });

  describe('the plants', () => {
    const queCrece = (
      semillas: readonly number[],
      terreno: readonly number[] = [],
      casas: readonly Casa[] = [],
      camino: readonly number[] = [],
    ): (Planta | null)[] =>
      plantasDe(semillas, terreno, lagosDe(terreno), casas, camino).map((b) => b.planta);

    it('depends on where the seed fell: on the plain, by the water, in it or up high', () => {
      const semillas = seguidas(300, 60);
      const de = (terreno: readonly number[]): Set<Planta | null> =>
        new Set(queCrece(semillas, terreno));
      expect(de([])).toEqual(new Set(['pasto', 'flor', 'arbusto', 'manzano']));
      expect(de(suelo([290, 80, 120]))).toEqual(new Set(['pino', 'piedra']));
      expect(de(suelo([290, 80, -40]))).toEqual(new Set(['nenufar', null]));
      const enLaOrilla = queCrece(seguidas(391, 8), suelo([400, 30, -40]));
      expect(enLaOrilla.every((p) => p === 'junco' || p === 'sauce')).toBe(true);
    });

    it('the same seed gives the same plant every time', () => {
      expect(queCrece([310, 320, 330])).toEqual(queCrece([310, 320, 330]));
    });

    it('nothing grows under a house or on the path, and it comes back without them', () => {
      expect(queCrece([400], [], [casa(400)])).toEqual([null]);
      expect(queCrece([400], [], [], [399, 400, 401])).toEqual([null]);
      expect(queCrece([400])).not.toEqual([null]);
      const alLado = 400 + Math.ceil(56 / PASO) + 1;
      expect(queCrece([alLado], [], [casa(400)])).not.toEqual([null]);
    });
  });

  describe('the floor to fly over', () => {
    const terreno = suelo([400, 1, 190], [500, 40, 120], [700, 30, -70]);
    const volado = sueloParaVolar(terreno);

    it('is never under the ground, nor lower than it was found', () => {
      for (let i = 0; i < MUESTRAS; i++)
        expect(volado[i]).toBeGreaterThanOrEqual(Math.max(0, terreno[i]) - 1e-9);
      expect(volado[715]).toBe(0);
    });

    it('goes up before the cliff and not on it', () => {
      const saltos = Array.from({ length: MUESTRAS - 1 }, (_, i) =>
        Math.abs(volado[i + 1] - volado[i]),
      );
      expect(Math.max(...saltos)).toBeLessThan(0.7 * PASO);
    });

    it('nobody built: there is nothing to go over', () => {
      expect(sueloParaVolar([])).toHaveLength(0);
    });
  });
});
