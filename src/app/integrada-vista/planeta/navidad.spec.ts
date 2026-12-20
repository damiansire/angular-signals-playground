import { esNavidad } from './navidad';

describe('esNavidad', () => {
  const dia = (mes: number, d: number): Date => new Date(2026, mes - 1, d, 12);

  it('va del 1 de diciembre al 6 de enero', () => {
    expect(esNavidad(dia(11, 30))).toBe(false);
    expect(esNavidad(dia(12, 1))).toBe(true);
    expect(esNavidad(dia(12, 31))).toBe(true);
    expect(esNavidad(dia(1, 6))).toBe(true);
    expect(esNavidad(dia(1, 7))).toBe(false);
  });

  it('la dirección la trae en cualquier fecha, y la saca', () => {
    expect(esNavidad(dia(7, 1), '')).toBe(true);
    expect(esNavidad(dia(12, 24), 'no')).toBe(false);
  });
});
