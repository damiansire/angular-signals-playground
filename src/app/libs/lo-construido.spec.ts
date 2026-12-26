import { conCompra, conConstruido, topeParaConstruir } from './compras';
import {
  MUESTRAS,
  SIN_CONSTRUIR,
  cabe,
  costoDeLoConstruido,
  distancia,
  leerConstruido,
  tocaLasObras,
  type Casa,
  type Construido,
} from './lo-construido';
import {
  PARTIDA_VACIA,
  conEstablecido,
  conViajePagado,
  escribirPartida,
  leerPartida,
  monedasGanadas,
  saldoDe,
  type Partida,
} from './partida';

const FORMA = [7, 3, 3, 2];
/** The first chapter solved: its seven coins and the fourteen of its building. */
const CON_TESORERIA: Partida = Array.from({ length: 7 }, (_, i) => i).reduce(
  (p, i) => conEstablecido(p, 0, i),
  PARTIDA_VACIA,
);
const casa = (c: number, mas: Partial<Casa> = {}): Casa => ({
  c,
  ancho: 100,
  pisos: 1,
  estilo: 'gema',
  ...mas,
});
const con = (mas: Partial<Construido>): Construido => ({ ...SIN_CONSTRUIR, ...mas });
const seguidas = (desde: number, cuantas: number): number[] =>
  Array.from({ length: cuantas }, (_, i) => desde + i);
/** `cuantas` samples in a row at the same height. */
const meseta = (desde: number, cuantas: number, alto: number): number[] =>
  Array.from({ length: MUESTRAS }, (_, i) => (i >= desde && i < desde + cuantas ? alto : 0));

describe('lo construido con la mano (ADR 0048)', () => {
  describe('what it costs', () => {
    it('nothing built costs nothing', () => {
      expect(costoDeLoConstruido(SIN_CONSTRUIR)).toBe(0);
    });

    it('a house costs one, and one more for each floor', () => {
      expect(costoDeLoConstruido(con({ casas: [casa(400)] }))).toBe(2);
      expect(costoDeLoConstruido(con({ casas: [casa(400, { pisos: 3 }), casa(500)] }))).toBe(6);
    });

    it('a path, one every thirty steps; and five seeds, one', () => {
      expect(costoDeLoConstruido(con({ camino: seguidas(300, 1) }))).toBe(1);
      expect(costoDeLoConstruido(con({ camino: seguidas(300, 30) }))).toBe(1);
      expect(costoDeLoConstruido(con({ camino: seguidas(300, 31) }))).toBe(2);
      expect(costoDeLoConstruido(con({ semillas: seguidas(300, 5) }))).toBe(1);
      expect(costoDeLoConstruido(con({ semillas: seguidas(300, 6) }))).toBe(2);
    });

    it('the ground, by how much of it moves: digging costs the same as raising', () => {
      expect(costoDeLoConstruido(con({ terreno: meseta(300, 22, 100) }))).toBe(2);
      expect(costoDeLoConstruido(con({ terreno: meseta(300, 44, -50) }))).toBe(2);
    });
  });

  describe('in the saved game', () => {
    it('what stands is paid, and taking it down gives the coins back', () => {
      expect(saldoDe(CON_TESORERIA)).toBe(21);
      const conCasa = conConstruido(CON_TESORERIA, con({ casas: [casa(400, { pisos: 2 })] }));
      expect(saldoDe(conCasa)).toBe(18);
      expect(monedasGanadas(conCasa)).toBe(21);
      expect(saldoDe(conConstruido(conCasa, SIN_CONSTRUIR))).toBe(21);
    });

    it('nothing is built on credit', () => {
      const cara = con({ casas: seguidas(0, 4).map((k) => casa(300 + k * 60, { pisos: 5 })) });
      expect(costoDeLoConstruido(cara)).toBe(24);
      expect(conConstruido(CON_TESORERIA, cara)).toBe(CON_TESORERIA);
    });

    it('with a debt nothing goes up, but what stands can come down', () => {
      const pobre = conEstablecido(conEstablecido(PARTIDA_VACIA, 0, 0), 0, 1);
      const conCasa = conConstruido(pobre, con({ casas: [casa(400)] }));
      const debe = conViajePagado(conCasa, 2);
      expect(saldoDe(debe)).toBe(-3);
      expect(topeParaConstruir(debe)).toBe(2);
      expect(conConstruido(debe, con({ casas: [casa(400, { pisos: 2 })] }))).toBe(debe);
      expect(saldoDe(conConstruido(debe, SIN_CONSTRUIR))).toBe(-1);
    });

    it('what is built is not left for the workshop', () => {
      const casas = [casa(400, { pisos: 6 }), casa(500, { pisos: 6 }), casa(600, { pisos: 5 })];
      const sinNada = conConstruido(CON_TESORERIA, con({ casas }));
      expect(saldoDe(sinNada)).toBe(1);
      expect(conCompra(sinNada, 'calco-rayo')).toBe(sinNada);
    });

    it('it comes back as it was left, and the balance is not written down', () => {
      const p = conConstruido(
        CON_TESORERIA,
        con({
          terreno: meseta(300, 20, -40),
          camino: seguidas(290, 40),
          casas: [casa(400, { estilo: 'hongo' })],
          semillas: [200, 205, 960],
        }),
      );
      expect(p).not.toBe(CON_TESORERIA);
      const escrita = escribirPartida(p);
      expect(leerPartida(escrita, FORMA)).toEqual(p);
      expect(Object.keys(JSON.parse(escrita))).not.toContain('saldo');
    });

    it('a game from before has nothing built, and finds the new coins of its buildings', () => {
      const vieja = JSON.stringify({ v: 4, establecidos: CON_TESORERIA.establecidos, viajes: [2] });
      const p = leerPartida(vieja, FORMA);
      expect(p.construido).toEqual(SIN_CONSTRUIR);
      expect(saldoDe(p)).toBe(18);
    });

    it('what the coins do not pay for is dropped, and the rest stays', () => {
      const casas = [casa(400, { pisos: 6 }), casa(500, { pisos: 6 }), casa(600, { pisos: 6 })];
      const camino = seguidas(300, 30);
      const p = leerPartida(
        escribirPartida({ ...CON_TESORERIA, construido: con({ camino, casas }) }),
        FORMA,
      );
      expect(p.construido).toEqual(con({ camino }));
      expect(saldoDe(p)).toBe(20);
    });

    it('the workshop goes first: what was bought is not paid with the same coins', () => {
      const comprada = conCompra(CON_TESORERIA, 'estela-arcoiris');
      const casas = [casa(400, { pisos: 6 }), casa(500, { pisos: 6 }), casa(600, { pisos: 2 })];
      const p = leerPartida(escribirPartida({ ...comprada, construido: con({ casas }) }), FORMA);
      expect(p.compradas).toEqual(['estela-arcoiris']);
      expect(p.construido.casas).toEqual([]);
    });
  });

  describe('read from storage', () => {
    it('without the right shape, nothing is built', () => {
      for (const roto of [null, undefined, 'casas', 7, [], { casas: 'dos', terreno: [1, 2] }])
        expect(leerConstruido(roto, 99)).toEqual(SIN_CONSTRUIR);
    });

    it('drops what is out of range, repeated or on top of something else', () => {
      const leido = leerConstruido(
        {
          terreno: meseta(300, 3, 5000).map((h, i) => (i === 400 ? 0.5 : i === 401 ? 'x' : h)),
          camino: [500, 499, 499, -1, MUESTRAS, 2.5, '3'],
          casas: [
            casa(400),
            casa(405),
            casa(600, { ancho: 5000 }),
            casa(700, { pisos: 9 }),
            { ...casa(800), estilo: 'castillo' },
            null,
            casa(900, { estilo: 'taller' }),
          ],
          semillas: [700, 700, null, 650],
        },
        99,
      );
      expect(leido.terreno.filter((h) => h !== 0)).toEqual([190, 190, 190]);
      expect(leido.camino).toEqual([499, 500]);
      expect(leido.casas).toEqual([casa(400), casa(900, { estilo: 'taller' })]);
      expect(leido.semillas).toEqual([650, 700]);
    });

    it('nothing stands where the buildings of the challenges go', () => {
      const leido = leerConstruido(
        {
          terreno: meseta(0, 40, 60),
          camino: [0, 64, 1070, 151],
          casas: [casa(0), casa(155), casa(170)],
          semillas: [150, 975, 974],
        },
        99,
      );
      expect(leido).toEqual(con({ camino: [151], casas: [casa(170)], semillas: [974] }));
    });
  });

  describe('the ring', () => {
    it('measures by the short way, also across the treasury', () => {
      expect(distancia(5, 1075)).toBe(10);
      expect(distancia(1075, 5)).toBe(-10);
    });

    it('the place of the buildings goes across it', () => {
      expect([975, 1079, 0, 150].every((i) => tocaLasObras(i))).toBe(true);
      expect([974, 151, 540].some((i) => tocaLasObras(i))).toBe(false);
      expect(tocaLasObras(160, 10)).toBe(true);
      expect(tocaLasObras(161, 10)).toBe(false);
    });

    it('two houses do not share a wall', () => {
      expect(cabe({ c: 400, ancho: 100 }, [casa(420)])).toBe(false);
      expect(cabe({ c: 400, ancho: 100 }, [casa(422)])).toBe(true);
    });
  });
});
