import { EN_EL_PECHO, MANGO, PUNO_L, PUNO_R, abrazar, type Abrazo } from './abrazo';

const L = { ...PUNO_L, giro: 4 };
const R = { ...PUNO_R, giro: -5 };
/** Where a transform of the hug puts a point of its own drawing. */
function donde(transform: string, x: number, y: number): DOMPoint {
  const m = new DOMMatrix();
  for (const [, que, args] of transform.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a, b = a] = args.split(/[ ,]+/).map(Number);
    if (que === 'translate') m.translateSelf(a, b);
    else if (que === 'scale') m.scaleSelf(a, b);
    else m.rotateSelf(a);
  }
  return new DOMPoint(x, y).matrixTransform(m);
}
const lampara = (a: Abrazo): DOMPoint => donde(a.lampara, MANGO.x, MANGO.y);

describe('el abrazo de la lamparita', () => {
  it('empieza donde están sus manos y termina en el pecho', () => {
    const antes = abrazar(0, L, R);
    expect(donde(antes.manoL, PUNO_L.x, PUNO_L.y).x).toBeCloseTo(L.x, 1);
    expect(donde(antes.manoR, PUNO_R.x, PUNO_R.y).y).toBeCloseTo(R.y, 1);
    expect(Math.hypot(lampara(antes).x - MANGO.x, lampara(antes).y - MANGO.y)).toBeLessThan(2);
    const despues = abrazar(1, L, R);
    expect(donde(despues.manoL, PUNO_L.x, PUNO_L.y).x).toBeCloseTo(EN_EL_PECHO.manoL.x, 1);
    expect(lampara(despues).x).toBeCloseTo(EN_EL_PECHO.mango.x, 1);
    expect(lampara(despues).y).toBeCloseTo(EN_EL_PECHO.mango.y, 1);
  });

  it('la lamparita viaja sin saltos: ningún paso chico la mueve mucho', () => {
    let antes = lampara(abrazar(0, L, R));
    for (let k = 1; k <= 100; k++) {
      const ahora = lampara(abrazar(k / 100, L, R));
      expect(Math.hypot(ahora.x - antes.x, ahora.y - antes.y), `paso ${k}`).toBeLessThan(14);
      antes = ahora;
    }
  });

  it('va por afuera y por abajo: nunca le cruza la cara', () => {
    for (let k = 0; k <= 50; k++) {
      const p = donde(abrazar(k / 50, L, R).lampara, 184, 320);
      const enLaCara = p.x > 380 && p.x < 760 && p.y < 700;
      expect(enLaCara, `paso ${k}`).toBe(false);
    }
  });
});
