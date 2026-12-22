import { conCompra, conParteDeFabrica, conPuesta } from './compras';
import {
  PARTIDA_VACIA,
  conEstablecido,
  equipoGuardado,
  escribirPartida,
  leerPartida,
  monedasGanadas,
  saldoDe,
  type Partida,
} from './partida';

/** Pages of each chapter, enough to solve a few. */
const SUBS = [7, 3, 3];

describe('las monedas y el taller (ADR 0039)', () => {
  const conResueltos = (n: number): Partida =>
    Array.from({ length: n }, (_, i) => i).reduce(
      (p, i) => conEstablecido(p, i < 7 ? 0 : 1, i < 7 ? i : i - 7),
      PARTIDA_VACIA,
    );

  it('a challenge pays one coin, once', () => {
    const una = conEstablecido(PARTIDA_VACIA, 0, 0);
    expect(monedasGanadas(una)).toBe(1);
    expect(monedasGanadas(conEstablecido(una, 0, 0))).toBe(1);
  });

  it('buying lowers the balance and leaves what was earned alone', () => {
    const p = conCompra(conResueltos(6), 'calco-rayo');
    expect(p.compradas).toEqual(['calco-rayo']);
    expect(monedasGanadas(p)).toBe(6);
    expect(saldoDe(p)).toBe(3);
  });

  it('does not sell twice nor beyond the balance', () => {
    const p = conCompra(conResueltos(4), 'calco-rayo');
    expect(conCompra(p, 'calco-rayo')).toBe(p);
    expect(conCompra(p, 'antena-estrella')).toBe(p);
  });

  it('a bought piece goes on any ship, and only on the one it was put on', () => {
    let p = conCompra(conResueltos(3), 'calco-rayo');
    expect(conPuesta(p, 1, 'antena-estrella')).toBe(p);
    p = conPuesta(p, 1, 'calco-rayo');
    expect(p.equipo).toEqual([{}, { calco: 'calco-rayo' }, {}]);
    expect(conParteDeFabrica(p, 1, 'calco').equipo).toEqual([{}, {}, {}]);
  });

  it('what was bought and worn comes back from storage', () => {
    const p = conPuesta(conCompra(conResueltos(5), 'estela-burbujas'), 0, 'estela-burbujas');
    expect(leerPartida(escribirPartida(p), SUBS)).toEqual(p);
    expect(equipoGuardado({ getItem: () => escribirPartida(p) })).toEqual(p.equipo);
  });

  it('a game saved before the workshop keeps its coins and wears nothing', () => {
    const antes = JSON.stringify({ v: 4, establecidos: ['0/0', '0/1'], prologo: true });
    const p = leerPartida(antes, SUBS);
    expect(saldoDe(p)).toBe(2);
    expect(p.equipo).toEqual([{}, {}, {}]);
  });

  it('drops what was written by hand: unpaid, unknown, repeated or on the wrong part', () => {
    const crudo = JSON.stringify({
      ...conResueltos(4),
      v: 4,
      compradas: ['calco-rayo', 'calco-rayo', 'no-existe', 7, 'estela-arcoiris'],
      equipo: [
        { calco: 'calco-rayo', estela: 'estela-arcoiris' },
        { antena: 'calco-rayo' },
        'nada',
        { calco: 'calco-rayo' },
      ],
    });
    const p = leerPartida(crudo, SUBS);
    expect(p.compradas).toEqual(['calco-rayo']);
    expect(p.equipo).toEqual([{ calco: 'calco-rayo' }, {}, {}]);
  });

  it('a broken or blocked storage leaves the ships as they came', () => {
    expect(equipoGuardado({ getItem: () => '{no' })).toEqual([{}, {}, {}]);
    expect(
      equipoGuardado({
        getItem: () => {
          throw new Error('blocked');
        },
      }),
    ).toEqual([{}, {}, {}]);
  });
});
