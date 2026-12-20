import { ejeRecto, puntoDeHaz } from './haces-de-luz';
import {
  CUERPO_MS,
  DESTEJE_MS,
  LAMPARA_MS,
  OJOS_MS,
  avanceDeHilo,
  cintaDeParticula,
  cuerpoQueNace,
  destelloDelNacimiento,
  hacesQueLlegan,
  hiloDe,
  orbitaQueQueda,
  particulaEnHilo,
} from './nacimiento-de-angie';
import { anclajesDe, armarReloj } from './prologo-guion';

const ALCANCE = 300;
const CUANTAS = 24;
const centro = { x: 800, y: 450 };
const eje = ejeRecto(centro, 600);

/** First ms in which `pasa` holds. */
const primero = (pasa: (t: number) => boolean): number => {
  for (let t = -DESTEJE_MS; t <= 2000; t += 5) if (pasa(t)) return t;
  return Infinity;
};

describe('el nacimiento de Angie', () => {
  it('la cara vuelve primero, después la gema, los brazos y piernas, y la lamparita al final', () => {
    const cara = primero((t) => t >= 0 && cuerpoQueNace(t).cara > 0.5);
    const gema = primero((t) => t >= 0 && cuerpoQueNace(t).gema > 0.5);
    const extremidades = primero((t) => t >= 0 && cuerpoQueNace(t).extremidades > 0.5);
    const rosa = primero((t) => t >= 0 && cuerpoQueNace(t).cristal < 0.5 && t > extremidades);
    const lampara = primero((t) => t >= 0 && cuerpoQueNace(t).lampara < 0.5);
    expect(cara).toBeLessThan(gema);
    expect(gema).toBeLessThan(extremidades);
    expect(extremidades).toBeLessThan(rosa);
    expect(rosa).toBeLessThan(lampara);
  });

  it('en el choque todavía no hay nada de ella, y al abrir los ojos está entera', () => {
    const antes = cuerpoQueNace(0);
    for (const parte of ['cara', 'gema', 'extremidades', 'mechonesVisibles'] as const) {
      expect(antes[parte], parte).toBeCloseTo(0, 1);
    }
    const c = cuerpoQueNace(OJOS_MS);
    expect(c).toEqual({
      ...c,
      levita: 0,
      cristal: 0,
      resplandor: 0,
      rayos: 0,
      aristas: 0,
      extremidades: 1,
      gema: 1,
      cara: 1,
      estira: 1,
      mechonesVisibles: 0,
      lampara: 0,
    });
  });

  it('entra antes de que la tripulación vuelva a hablar', () => {
    const reloj = armarReloj();
    const { choque } = anclajesDe(reloj);
    const siguiente = reloj.find((l) => l.id === 'reclamo-casi-matan')!;
    expect(CUERPO_MS).toBeLessThan(OJOS_MS);
    expect(LAMPARA_MS).toBeLessThan(OJOS_MS);
    expect(choque + OJOS_MS).toBeLessThan(siguiente.t0);
  });

  it('la trenza entra en la escena', () => {
    for (let t = -DESTEJE_MS; t < 0; t += 20) {
      const h = hacesQueLlegan(t, ALCANCE);
      expect(centro.y - h.base - h.largo, `t=${t}`).toBeGreaterThan(40);
    }
  });

  it('la trenza se cierra en el centro justo en el choque', () => {
    const h = hacesQueLlegan(-1, ALCANCE);
    expect(h.largo).toBeLessThan(6);
    for (const fase of [0, 2, 4]) {
      const p = puntoDeHaz(eje, h, fase, 1);
      expect(Math.hypot(p.x - centro.x, p.y - centro.y)).toBeLessThan(70);
    }
    expect(hacesQueLlegan(0, ALCANCE).opacidad).toBe(0);
  });

  it('cada partícula sale de su órbita, llega a su haz y no salta en el camino', () => {
    for (let k = 0; k < CUANTAS; k++) {
      const orbita = { x: k % 2 ? 1040 : 560, y: 450 };
      const en = (t: number) => particulaEnHilo(k, CUANTAS, orbita, t, eje, ALCANCE);
      expect(en(-DESTEJE_MS)).toEqual(orbita);
      let antes = en(-DESTEJE_MS);
      for (let t = -DESTEJE_MS + 16; t < 0; t += 16) {
        const p = en(t);
        expect(Math.hypot(p.x - antes.x, p.y - antes.y), `k=${k} t=${t}`).toBeLessThan(60);
        antes = p;
      }
      const fin = en(0);
      expect(Math.hypot(fin.x - centro.x, fin.y - centro.y)).toBeLessThan(70);
    }
  });

  it('del átomo rosa salen dos haces y del dorado uno, todos con partículas', () => {
    const cintas = Array.from({ length: CUANTAS }, (_, k) => cintaDeParticula(k));
    expect(cintas.filter((c) => c === 1)).toHaveLength(12);
    expect(cintas.filter((c) => c === 0)).toHaveLength(6);
    expect(cintas.filter((c) => c === 2)).toHaveLength(6);
  });

  it('los hilos se entregan a la trenza antes del choque, y de los átomos no queda nada', () => {
    for (let k = 0; k < CUANTAS; k++) {
      expect(avanceDeHilo(k, -200)).toBe(1);
      expect(hiloDe(k, -DESTEJE_MS).opacidad).toBe(0);
      expect(hiloDe(k, -100)).toEqual(expect.objectContaining({ opacidad: 0, bola: 0 }));
    }
    for (const j of [0, 1, 2]) {
      expect(orbitaQueQueda(j, -DESTEJE_MS)).toBe(1);
      expect(orbitaQueQueda(j, -500)).toBe(0);
    }
    // Something is always on screen in between: the ribbons are there before the threads leave.
    for (let t = -DESTEJE_MS; t < 0; t += 20) {
      const hilos = Math.max(
        ...Array.from({ length: CUANTAS }, (_, k) =>
          Math.max(hiloDe(k, t).opacidad, hiloDe(k, t).bola),
        ),
      );
      expect(Math.max(hilos, hacesQueLlegan(t, ALCANCE).opacidad), `t=${t}`).toBeGreaterThan(0.6);
    }
  });

  it('el destello es corto: no tapa la cara que vuelve', () => {
    expect(destelloDelNacimiento(0).opacidad).toBe(1);
    expect(destelloDelNacimiento(-130).opacidad).toBe(0);
    expect(destelloDelNacimiento(300).opacidad).toBe(0);
    expect(destelloDelNacimiento(LAMPARA_MS).opacidad).toBe(1);
    expect(destelloDelNacimiento(OJOS_MS).opacidad).toBe(0);
  });
});
