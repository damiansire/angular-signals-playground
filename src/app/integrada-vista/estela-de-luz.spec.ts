import { cintaAfinada, puntoDelVuelo, ritmoDelVuelo, tramoDelVuelo } from './estela-de-luz';

const DESDE = { x: 840, y: 275 };
const SOL = { x: 1350, y: 190 };
/** How far a point is from the straight line between the two. */
function desvio(p: { x: number; y: number }): number {
  const dx = SOL.x - DESDE.x;
  const dy = SOL.y - DESDE.y;
  return Math.abs((p.x - DESDE.x) * dy - (p.y - DESDE.y) * dx) / Math.hypot(dx, dy);
}

describe('la estela de la luz que va al sol', () => {
  it('sale de donde nació y llega justo al sol', () => {
    expect(puntoDelVuelo(DESDE, SOL, 0)).toEqual(DESDE);
    const llega = puntoDelVuelo(DESDE, SOL, 1);
    expect(llega.x).toBeCloseTo(SOL.x, 6);
    expect(llega.y).toBeCloseTo(SOL.y, 6);
  });

  it('el camino es un arco y no una recta', () => {
    expect(desvio(puntoDelVuelo(DESDE, SOL, 0.5))).toBeGreaterThan(80);
  });

  it('la cola también es curva: no es una barra girada hacia el sol', () => {
    const cola = tramoDelVuelo(DESDE, SOL, 0.25, 0.6);
    const [a, medio, b] = [cola[0], cola[9], cola[18]];
    const cruz = (b.x - a.x) * (medio.y - a.y) - (b.y - a.y) * (medio.x - a.x);
    expect(Math.abs(cruz) / Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThan(6);
  });

  it('sin camino recorrido no hay cola', () => {
    expect(cintaAfinada(tramoDelVuelo(DESDE, SOL, 0, 0), 12)).toBe('');
  });

  it('el ritmo empieza y termina quieto, y nunca vuelve atrás', () => {
    expect([ritmoDelVuelo(0), ritmoDelVuelo(1)]).toEqual([0, 1]);
    for (let k = 1; k <= 20; k++) {
      expect(ritmoDelVuelo(k / 20)).toBeGreaterThan(ritmoDelVuelo((k - 1) / 20));
    }
  });
});
