import { CENTRO_DE_LA_GEMA, CONTORNO_DE_LA_GEMA, facetas } from './gema';

describe('la gema', () => {
  it('el centro de las facetas cae adentro del contorno', () => {
    // A ray to the right crosses the outline an odd number of times from inside it.
    const { x, y } = CENTRO_DE_LA_GEMA;
    let cruces = 0;
    CONTORNO_DE_LA_GEMA.forEach((p, i) => {
      const q = CONTORNO_DE_LA_GEMA[(i + 1) % CONTORNO_DE_LA_GEMA.length];
      if (p.y > y !== q.y > y && x < p.x + ((y - p.y) * (q.x - p.x)) / (q.y - p.y)) cruces++;
    });
    expect(cruces % 2).toBe(1);
  });

  it('hay dos facetas por lado y las vecinas nunca tienen el mismo tono', () => {
    const f = facetas();
    expect(f.length).toBe(CONTORNO_DE_LA_GEMA.length * 2);
    f.forEach((x, i) => expect(x.tono, `faceta ${i}`).not.toBe(f[(i + 1) % f.length].tono));
  });
});
