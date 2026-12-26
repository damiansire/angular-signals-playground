import {
  aplanar,
  borrar,
  derribar,
  empujar,
  levantarCasa,
  moverTierra,
  pisarCamino,
  planoDeCasa,
  sembrar,
  sinEmpuje,
  sumarPiso,
  trazoEntre,
} from './construir';
import {
  HONDO,
  MUESTRAS,
  PISOS_TOPE,
  SIN_CONSTRUIR,
  costoDeLoConstruido,
  leerConstruido,
  tocaLasObras,
  type Casa,
  type Construido,
} from './lo-construido';
import { alturaEn } from './suelo-de-la-base';

const casa = (c: number, mas: Partial<Casa> = {}): Casa => ({
  c,
  ancho: 100,
  pisos: 1,
  estilo: 'gema',
  ...mas,
});
const con = (mas: Partial<Construido>): Construido => ({ ...SIN_CONSTRUIR, ...mas });
const SOBRA = 99;
const empujon = (de: number, a = de): Float32Array => empujar(sinEmpuje(), trazoEntre(de, a));

describe('las herramientas de construir (ADR 0048)', () => {
  it('a stroke covers every sample between two positions, also across the treasury', () => {
    expect(trazoEntre(10, 13)).toEqual([10, 11, 12, 13]);
    expect(trazoEntre(1, 1078)).toEqual([1, 0, 1079, 1078]);
    expect(trazoEntre(5, 5)).toEqual([5]);
  });

  describe('the ground', () => {
    it('goes up to the hand, and fades to the sides', () => {
      const { queda, freno } = moverTierra(SIN_CONSTRUIR, empujon(400), 100, SOBRA);
      expect(freno).toBeNull();
      expect(alturaEn(queda.terreno, 400)).toBe(100);
      expect(alturaEn(queda.terreno, 414)).toBeGreaterThan(20);
      expect(alturaEn(queda.terreno, 414)).toBeLessThan(60);
      expect(alturaEn(queda.terreno, 460)).toBe(0);
    });

    it('goes sideways with the hand, and stops at the bottom', () => {
      const { queda } = moverTierra(SIN_CONSTRUIR, empujon(400, 440), -500, SOBRA);
      for (const i of [400, 420, 440]) expect(alturaEn(queda.terreno, i)).toBe(HONDO);
    });

    it('back where the hand came down, nothing was moved', () => {
      expect(moverTierra(SIN_CONSTRUIR, empujon(400), 0, SOBRA).queda).toEqual(SIN_CONSTRUIR);
    });

    it('stays where the coins end, instead of jumping back', () => {
      const { queda, freno } = moverTierra(SIN_CONSTRUIR, empujon(400, 440), 190, 3);
      expect(freno).toBe('monedas');
      expect(costoDeLoConstruido(queda)).toBeLessThanOrEqual(3);
      expect(alturaEn(queda.terreno, 420)).toBeGreaterThan(20);
    });

    it('the one of the buildings does not move, and there is no step next to it', () => {
      const { queda } = moverTierra(SIN_CONSTRUIR, empujon(130, 190), 150, SOBRA);
      queda.terreno.forEach((h, i) => {
        if (tocaLasObras(i)) expect(h, String(i)).toBe(0);
        else expect(Math.abs(h - queda.terreno[i - 1]), String(i)).toBeLessThan(20);
      });
      expect(alturaEn(queda.terreno, 190)).toBe(150);
      expect(moverTierra(SIN_CONSTRUIR, empujon(20), 150, SOBRA)).toEqual({
        queda: SIN_CONSTRUIR,
        freno: 'obra',
      });
    });
  });

  describe('the path', () => {
    it('is stepped where the hand goes, and going over it again costs nothing', () => {
      const { queda } = pisarCamino(SIN_CONSTRUIR, trazoEntre(400, 420), SOBRA);
      expect(queda.camino).toHaveLength(27);
      expect(pisarCamino(queda, trazoEntre(420, 400), SOBRA)).toEqual({ queda, freno: null });
    });

    it('stops where the coins end', () => {
      const { queda, freno } = pisarCamino(SIN_CONSTRUIR, trazoEntre(400, 500), 1);
      expect(freno).toBe('monedas');
      expect(queda.camino).toHaveLength(30);
    });

    it('does not go through the buildings', () => {
      const { queda, freno } = pisarCamino(SIN_CONSTRUIR, trazoEntre(140, 170), SOBRA);
      expect(freno).toBe('obra');
      expect(queda.camino[0]).toBe(151);
    });
  });

  describe('the seeds', () => {
    it('fall along the stroke, never on top of each other', () => {
      const { queda } = sembrar(SIN_CONSTRUIR, trazoEntre(400, 440), SOBRA);
      expect(queda.semillas.length).toBeGreaterThan(8);
      queda.semillas.slice(1).forEach((s, k) => {
        expect(s - queda.semillas[k]).toBeGreaterThanOrEqual(2);
      });
      expect(sembrar(queda, trazoEntre(400, 440), SOBRA).queda).toBe(queda);
    });

    it('five for each coin', () => {
      const { queda, freno } = sembrar(SIN_CONSTRUIR, trazoEntre(400, 500), 2);
      expect(freno).toBe('monedas');
      expect(queda.semillas).toHaveLength(10);
    });
  });

  describe('the houses', () => {
    const desde = { i: 400, h: 4 };

    it('a tap is the smallest one; dragging makes it wide and tall', () => {
      expect(planoDeCasa(desde, desde, [], 'gema')).toMatchObject({ ancho: 92, pisos: 1 });
      const grande = planoDeCasa(desde, { i: 440, h: 180 }, [], 'hongo');
      expect(grande).toMatchObject({ ancho: 209, pisos: 3, estilo: 'hongo', c: 420 });
      const aLaIzquierda = planoDeCasa(desde, { i: 360, h: 180 }, [], 'hongo');
      expect(aLaIzquierda.c).toBe(380);
    });

    it('never bigger than what the saved game accepts', () => {
      const { ancho, pisos } = planoDeCasa(desde, { i: 700, h: 2000 }, [], 'gema');
      expect(ancho).toBe(330);
      expect(pisos).toBe(PISOS_TOPE);
    });

    it('go up only if they fit and the coins pay for them', () => {
      const una = levantarCasa(SIN_CONSTRUIR, casa(400), 2);
      expect(una).toEqual({ queda: con({ casas: [casa(400)] }), freno: null });
      expect(levantarCasa(SIN_CONSTRUIR, casa(400), 1).freno).toBe('monedas');
      expect(levantarCasa(una.queda, casa(410), SOBRA).freno).toBe('casa');
      expect(levantarCasa(una.queda, casa(20), SOBRA)).toEqual({ queda: una.queda, freno: 'obra' });
    });

    it('take one more floor, up to the last one', () => {
      const una = con({ casas: [casa(400), casa(500)] });
      expect(sumarPiso(una, casa(400), 5).queda.casas).toEqual([
        casa(400, { pisos: 2 }),
        casa(500),
      ]);
      expect(sumarPiso(una, casa(400), 4)).toEqual({ queda: una, freno: 'monedas' });
      const alta = con({ casas: [casa(400, { pisos: PISOS_TOPE })] });
      expect(sumarPiso(alta, alta.casas[0], SOBRA).queda).toBe(alta);
    });
  });

  describe('taking down', () => {
    const todo = con({
      terreno: moverTierra(SIN_CONSTRUIR, empujon(600), 120, SOBRA).queda.terreno,
      camino: [398, 399, 400, 401, 450],
      casas: [casa(400), casa(500)],
      semillas: [396, 404, 420],
    });

    it('takes what is under the hand and leaves the rest', () => {
      const queda = borrar(todo, [400]);
      expect(queda.camino).toEqual([450]);
      expect(queda.semillas).toEqual([420]);
      expect(queda.casas).toBe(todo.casas);
      expect(queda.terreno).toBe(todo.terreno);
      expect(borrar(todo, [700])).toBe(todo);
      expect(derribar(todo, casa(400)).casas).toEqual([casa(500)]);
    });

    it('the ground goes back to how it was found, and with it its coins', () => {
      expect(aplanar(todo, empujon(570, 630)).terreno).toEqual([]);
      expect(aplanar(todo, empujon(800))).toBe(todo);
      const cuesta = costoDeLoConstruido(todo);
      expect(costoDeLoConstruido(aplanar(todo, empujon(600)))).toBeLessThan(cuesta);
    });
  });

  it('whatever the hand does, the saved game reads it back the same', () => {
    let queda = SIN_CONSTRUIR;
    queda = moverTierra(queda, empujon(200, 260), -60, SOBRA).queda;
    queda = moverTierra(queda, empujon(960, 940), 170, SOBRA).queda;
    queda = pisarCamino(queda, trazoEntre(180, 280), SOBRA).queda;
    queda = sembrar(queda, trazoEntre(155, 330), SOBRA).queda;
    queda = levantarCasa(
      queda,
      planoDeCasa({ i: 500, h: 0 }, { i: 530, h: 200 }, [], 'taller'),
      99,
    ).queda;
    expect(queda.terreno).toHaveLength(MUESTRAS);
    expect(leerConstruido(JSON.parse(JSON.stringify(queda)), 999)).toEqual(queda);
  });
});
