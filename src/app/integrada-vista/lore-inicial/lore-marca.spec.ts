import { brochazo, dibujarMarca, pintarMarca } from './lore-marca';

describe('lore-marca', () => {
  const a = { x: 0, y: 0 };
  const b = { x: 100, y: 100 };

  it('a stroke that has not started is nothing, and the same stroke is always the same', () => {
    expect(brochazo(a, b, 20, 0, 1)).toBe('');
    expect(brochazo(a, b, 20, 0.6, 1)).toBe(brochazo(a, b, 20, 0.6, 1));
  });

  it('grows along its way: painted further, it reaches further', () => {
    const hasta = (u: number): number =>
      Math.max(...[...brochazo(a, b, 20, u, 1).matchAll(/-?[\d.]+/g)].map((m) => Number(m[0])));
    expect(hasta(0.4)).toBeLessThan(hasta(0.7));
    expect(hasta(0.7)).toBeLessThan(hasta(1));
  });

  it('the house is whole until the strike, and breaks in two with it', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const m = dibujarMarca(
      document.createElementNS(svg.namespaceURI!, 'g') as SVGGElement,
      0,
      0,
      90,
    );
    pintarMarca(m, 1, 0);
    expect(m.mitades.map((x) => x.getAttribute('transform'))).toEqual(
      m.mitades.map(() => expect.stringMatching(/translate\(-?0 0\) rotate\(-?0\)/)),
    );
    pintarMarca(m, 1, 1);
    expect(m.mitades[0].getAttribute('transform')).toContain('rotate(-5)');
    expect(m.mitades[1].getAttribute('transform')).toContain('rotate(5)');
    expect(m.tachas.every((x) => x.getAttribute('d'))).toBe(true);
  });
});
