import { fotosDelVuelo } from './nave-abierta';

describe('fotosDelVuelo', () => {
  const medio = { x: 500, y: 300 };
  // The story's ship: small and low on the screen.
  const enLaHistoria = new DOMMatrix([0.1, 0, 0, 0.1, 470, 500]);
  const deCerca = new DOMMatrix();
  const ancla = { x: 500, y: 300 };
  const distancia = (m: DOMMatrix): number => {
    const p = m.transformPoint(ancla);
    return Math.hypot(p.x - medio.x, p.y - medio.y);
  };

  it('starts and ends on the two framings', () => {
    const fotos = fotosDelVuelo(enLaHistoria, deCerca, medio);
    expect(fotos[0].toString()).toBe(enLaHistoria.toString());
    const ultima = fotos[fotos.length - 1];
    expect(ultima.a).toBeCloseTo(1);
    expect(ultima.e).toBeCloseTo(0);
    expect(ultima.f).toBeCloseTo(0);
  });

  it('grows the scale by the same factor every step', () => {
    const fotos = fotosDelVuelo(enLaHistoria, deCerca, medio, 8);
    const factores = fotos.slice(1).map((m, i) => m.a / fotos[i].a);
    for (const f of factores) expect(f).toBeCloseTo(factores[0]);
  });

  it('on the way in, the ship is near the middle while still small', () => {
    const fotos = fotosDelVuelo(enLaHistoria, deCerca, medio, 10);
    const lejos = distancia(fotos[0]);
    // Halfway, the scale is only ~0.3: the ship has to be almost there already.
    expect(fotos[5].a).toBeLessThan(0.4);
    expect(distancia(fotos[5])).toBeLessThan(lejos * 0.2);
  });

  it('on the way out, it stays in the middle while shrinking and drifts home late', () => {
    const fotos = fotosDelVuelo(deCerca, enLaHistoria, medio, 10);
    const lejos = distancia(fotos[10]);
    expect(distancia(fotos[5])).toBeLessThan(lejos * 0.2);
  });
});
