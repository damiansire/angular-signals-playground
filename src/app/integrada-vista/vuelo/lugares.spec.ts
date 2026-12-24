import { MEDIA_COSA, PISTA_LIBRE, lugarDe } from './lugares';
import { ALTURA_MINIMA, anguloSobre, naveEn, sobre, volar } from './vuelo-fisica';
import {
  claroMasCerca,
  dondeEsperarlos,
  pilotoAlClaro,
  tramoDe,
  type Ocupado,
} from './vuelo-mundo';

const GRADO = Math.PI / 180;
const MUNDO = tramoDe(40_000, false);
const ALLA = MUNDO.planetas[1];
const GEMELOS = tramoDe(40_000, false, true);
const RADIO_DE_ALLA = ALLA.radio;
const media = (c: { readonly cosa: keyof typeof MEDIA_COSA }): number =>
  MEDIA_COSA[c.cosa] / RADIO_DE_ALLA / GRADO;

describe('the planets they arrive at', () => {
  for (const destino of [2, 3, 4]) {
    const { hay, prende } = lugarDe(destino);

    it(`leaves the ground free where they land (chapter ${destino})`, () => {
      for (const c of hay) expect(Math.abs(c.angulo) - media(c)).toBeGreaterThan(PISTA_LIBRE);
    });

    it(`has nothing on top of something else (chapter ${destino})`, () => {
      const enOrden = [...hay].sort((a, b) => a.angulo - b.angulo);
      enOrden.slice(1).forEach((c, i) => {
        const antes = enOrden[i];
        expect(c.angulo - media(c)).toBeGreaterThan(antes.angulo + media(antes));
      });
    });

    it(`only waits for lines of its own chapter (chapter ${destino})`, () => {
      for (const id of [prende, ...hay.flatMap((c) => c.desde ?? [])])
        expect(id).toMatch(new RegExp(`^c${destino}-`));
    });
  }
});

describe('where Angie waits', () => {
  const naves = (a: number): Ocupado[] => [[a * GRADO, 18 * GRADO]];
  const tanque: Ocupado = [34 * GRADO, 15 * GRADO];

  it('stands on the ground, next to the ships', () => {
    const { angulo, encima } = dondeEsperarlos(18 * GRADO, naves(0), [tanque]);
    expect(encima).toBe(false);
    expect(angulo / GRADO).toBeCloseTo(18, 0);
  });

  it('floats over what is there when there is no room close by', () => {
    const cosas: Ocupado[] = [tanque, [55 * GRADO, 16 * GRADO], [-20 * GRADO, 40 * GRADO]];
    const { angulo, encima } = dondeEsperarlos(28 * GRADO, naves(10), cosas);
    expect(encima).toBe(true);
    expect(angulo / GRADO).toBeCloseTo(28, 0);
  });
});

describe('landing on the other planet', () => {
  for (const [destino, mundo, alla] of [
    [2, MUNDO, ALLA],
    [3, MUNDO, ALLA],
    [4, GEMELOS, GEMELOS.planetas[1]],
    [4, GEMELOS, GEMELOS.planetas[2]],
  ] as const) {
    const cosas = lugarDe(destino).hay.map((c): Ocupado => [c.angulo * GRADO, media(c) * GRADO]);

    it(`never settles on top of something, wherever they come from (chapter ${destino}, planet ${mundo.planetas.indexOf(alla)})`, () => {
      for (let desde = -90; desde <= 90; desde += 6) {
        for (const corre of [-470, 0, 470]) {
          const lugar = sobre(alla, desde * GRADO, 112);
          const n = naveEn(lugar.x, lugar.y, mundo);
          n.vx = Math.cos(desde * GRADO) * corre;
          n.vy = Math.sin(desde * GRADO) * corre;
          const claro = claroMasCerca(desde * GRADO + (corre * 0.26) / RADIO_DE_ALLA, cosas);
          for (let t = 0; t < 2.6; t += 1 / 60)
            volar(n, pilotoAlClaro(anguloSobre(alla, n.x, n.y), claro), mundo, 1 / 60);
          const donde = anguloSobre(alla, n.x, n.y);
          expect(n.altura).toBeLessThan(ALTURA_MINIMA + 24);
          for (const [a, m] of cosas)
            expect(Math.abs(a - donde), `from ${desde} at ${corre}`).toBeGreaterThan(m);
        }
      }
    });
  }
});
