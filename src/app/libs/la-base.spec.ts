import {
  OBRAS,
  costoDeLosViajes,
  estaTerminada,
  leerViajes,
  obraDe,
  pagoDeLasObras,
  partesEnPie,
  pasajeA,
} from './la-base';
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

const TESORERIA = OBRAS[0];
const FORMA = [7, 3, 3, 2];
const conResueltos = (...ids: readonly string[]): Partida =>
  ids.reduce((p, id) => {
    const [c, s] = id.split('/').map(Number);
    return conEstablecido(p, c, s);
  }, PARTIDA_VACIA);
const todo = (concepto: number, partes: number): string[] =>
  Array.from({ length: partes }, (_, i) => `${concepto}/${i}`);

describe('la base', () => {
  it('a part stands for each challenge solved, and the skipped ones stay out', () => {
    expect(partesEnPie(TESORERIA, ['0/0', '0/3', '1/1'])).toEqual([
      true,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);
    expect(estaTerminada(TESORERIA, todo(0, 7))).toBe(true);
    expect(estaTerminada(TESORERIA, todo(0, 6))).toBe(false);
  });

  it('a finished building pays two for each part; an unfinished one, only its challenges', () => {
    expect(pagoDeLasObras(todo(0, 6))).toBe(0);
    expect(pagoDeLasObras([...todo(0, 7), ...todo(1, 3)])).toBe(20);
    expect(monedasGanadas(conResueltos(...todo(0, 6)))).toBe(6);
    expect(monedasGanadas(conResueltos(...todo(0, 7)))).toBe(21);
  });

  it('a chapter without a building pays nothing more and its trip is free', () => {
    expect(obraDe(3)).toBeNull();
    expect(pasajeA(5)).toBe(0);
    expect(conViajePagado(PARTIDA_VACIA, 5)).toBe(PARTIDA_VACIA);
  });

  it('leaving for a planet costs its fare once', () => {
    const lista = conResueltos(...todo(0, 7));
    const viajo = conViajePagado(lista, 2);
    expect(saldoDe(viajo)).toBe(18);
    expect(conViajePagado(viajo, 2)).toBe(viajo);
  });

  it('without coins it leaves on credit, and what is earned next pays the debt', () => {
    const fiado = conViajePagado(PARTIDA_VACIA, 2);
    expect(saldoDe(fiado)).toBe(-3);
    expect(saldoDe(conEstablecido(fiado, 1, 0))).toBe(-2);
  });

  it('the trips paid are kept, and the ones that do not exist are dropped', () => {
    const viajo = conViajePagado(conResueltos(...todo(0, 7)), 2);
    expect(leerPartida(escribirPartida(viajo), FORMA)).toEqual(viajo);
    expect(leerViajes([3, 2, 2, 40, '2', null])).toEqual([2, 3]);
    expect(leerViajes('2')).toEqual([]);
    expect(costoDeLosViajes([2, 3])).toBe(7);
  });

  it('a game from before the base owes nothing for the chapters it had already reached', () => {
    const vieja = JSON.stringify({ v: 4, establecidos: ['0/0'], cinematicas: [1, 2, 3] });
    expect(saldoDe(leerPartida(vieja, FORMA))).toBe(1);
  });
});
