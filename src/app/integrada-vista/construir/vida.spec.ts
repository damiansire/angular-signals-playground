import { MUESTRAS, SIN_CONSTRUIR, type Casa, type Construido } from '../../libs/lo-construido';
import { cimientosDe, lagosDe, plantasDe, puentesDe } from '../../libs/suelo-de-la-base';
import { loQueTarda } from './dibujo-casas';
import { Vida, type PlanetaLeido } from './vida';

const leer = (algo: Partial<Construido>): PlanetaLeido => {
  const c = { ...SIN_CONSTRUIR, ...algo };
  const agua = lagosDe(c.terreno);
  return {
    ...c,
    agua,
    puentes: puentesDe(c.camino, agua),
    cimientos: cimientosDe(c.casas, c.terreno),
    plantas: plantasDe(c.semillas, c.terreno, agua, c.casas, c.camino),
  };
};
const suelo = (desde: number, hasta: number, alto: number): number[] =>
  Array.from({ length: MUESTRAS }, (_, i) => (i >= desde && i <= hasta ? alto : 0));
const seguidas = (desde: number, hasta: number): number[] =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
const CASA: Casa = { c: 400, ancho: 110, pisos: 1, estilo: 'gema' };

/** Lets it live for a while, and says whether something was still on its way. */
function pasan(vida: Vida, p: PlanetaLeido, segundos: number, pide = true): boolean {
  for (let i = 0; i < segundos * 60; i++) vida.vivir(p, 1 / 60, pide);
  return vida.seMueve;
}

describe('what lives on the planet while it is built', () => {
  it('the ground catches up with the hand, and then rests', () => {
    const vida = new Vida(leer({}), 300);
    const p = leer({ terreno: suelo(700, 760, 100) });
    vida.vivir(p, 1 / 60, true);
    expect(vida.alturas[730]).toBeGreaterThan(0);
    expect(vida.alturas[730]).toBeLessThan(100);
    expect(pasan(vida, p, 2)).toBe(false);
    expect(vida.alturas[730]).toBe(100);
  });

  it('what was already there when they came does not build itself again', () => {
    const p = leer({ casas: [CASA], semillas: [700] });
    const vida = new Vida(p, 300);
    vida.vivir(p, 1 / 60, true);
    expect(vida.casasALaVista(p)[0].edad).toBe(Infinity);
    expect(vida.plantasALaVista(p)[0].crece).toBe(1);
    expect(vida.varadosALaVista(p)).toHaveLength(1);
  });

  it('once a house is up, a stranded ship comes to live in it; without the house, it leaves', () => {
    const vida = new Vida(leer({}), 300);
    const p = leer({ casas: [CASA] });
    pasan(vida, p, loQueTarda(CASA));
    expect(vida.varadosALaVista(p)).toHaveLength(0);
    pasan(vida, p, 4);
    expect(vida.varadosALaVista(p)[0].llega).toBe(1);
    vida.vivir(leer({}), 1 / 60, true);
    vida.vivir(p, 1 / 60, true);
    expect(vida.varadosALaVista(p)).toHaveLength(0);
  });

  it('with one more floor, only that one arrives', () => {
    const vida = new Vida(leer({ casas: [CASA] }), 300);
    const alta = { ...CASA, pisos: 2 };
    const p = leer({ casas: [alta] });
    vida.vivir(p, 1 / 60, true);
    const { edad } = vida.casasALaVista(p)[0];
    expect(edad).toBeGreaterThan(0.3);
    expect(edad).toBeLessThan(loQueTarda(alta));
  });

  it('where the ground changed, the same seed grows something else from nothing', () => {
    const antes = leer({ semillas: [720] });
    const vida = new Vida(antes, 300);
    const p = leer({ semillas: [720], terreno: suelo(690, 750, 120) });
    expect(p.plantas[0].planta).not.toBe(antes.plantas[0].planta);
    vida.vivir(p, 1 / 60, true);
    expect(vida.plantasALaVista(p)[0].crece).toBeLessThan(0.5);
    pasan(vida, p, 3);
    expect(vida.plantasALaVista(p)[0].crece).toBe(1);
  });

  describe('Angie', () => {
    const lago = { terreno: suelo(420, 470, -50) };

    it('stops at the water, and asks for a bridge only once there is a path to make it', () => {
      for (const pide of [true, false]) {
        const p = leer(lago);
        const vida = new Vida(p, 405);
        let penso = 0;
        for (let i = 0; i < 60 * 12; i++) {
          vida.vivir(p, 1 / 60, pide);
          penso = Math.max(penso, vida.pensamiento);
          expect(vida.angie.i > 421 && vida.angie.i < 469).toBe(false);
        }
        expect(penso).toBe(pide ? 1 : 0);
      }
    });

    it('with the bridge there, she crosses it over the water', () => {
      const p = leer({ ...lago, camino: seguidas(414, 476) });
      const vida = new Vida(p, 405);
      let cruzo = false;
      for (let i = 0; i < 60 * 20 && !cruzo; i++) {
        vida.vivir(p, 1 / 60, true);
        if (vida.angie.i > 444 && vida.angie.i < 446) expect(vida.angie.h).toBeGreaterThan(20);
        cruzo = vida.angie.i > 480;
      }
      expect(cruzo).toBe(true);
    });

    it('if the ground floods under her, she is taken to the shore', () => {
      const vida = new Vida(leer({}), 440);
      const p = leer(lago);
      pasan(vida, p, 1.5);
      expect(p.agua.some(({ a, b }) => vida.angie.i > a && vida.angie.i < b)).toBe(false);
    });
  });

  it('without movement, everything is where it ends up', () => {
    const vida = new Vida(leer({}), 300);
    const p = leer({ terreno: suelo(700, 760, 100), casas: [CASA], semillas: [900] });
    vida.asentar(p);
    expect(vida.seMueve).toBe(false);
    expect(vida.alturas[730]).toBe(100);
    expect(vida.varadosALaVista(p)[0].llega).toBe(1);
  });
});
