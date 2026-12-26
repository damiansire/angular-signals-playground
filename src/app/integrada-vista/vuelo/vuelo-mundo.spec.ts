import { azar } from '../../libs/azar';
import { MUESTRAS } from '../../libs/lo-construido';
import { alturaEn, sueloParaVolar } from '../../libs/suelo-de-la-base';
import { cinematicaDe } from '../cinematicas/cinematicas-datos';
import { relojDe } from '../cinematicas/cinematica-guion';
import { loQueDuraLaCharla, turnosDe } from './vuelo-charla';
import {
  ALTURA_MINIMA,
  SIN_MANDO,
  apego,
  enElCamino,
  naveEn,
  perseguir,
  sobre,
  sueloDe,
  volar,
  type Mando,
  type Movil,
  type Nave,
} from './vuelo-fisica';
import { dePares, enElCielo, sobreElHorizonte, zoomA } from './vuelo-camara';
import {
  alLado,
  circuloDe,
  dondePararse,
  enRacimos,
  rodear,
  ALCANCE_DE_LA_LUZ,
  LA_BASE,
  tramoDe,
  type Ocupado,
  type Tramo,
} from './vuelo-mundo';

const turnosDelCapitulo = (n: number) => turnosDe(relojDe(cinematicaDe(n)!, true));
const charlaDel = (n: number): number => loQueDuraLaCharla(turnosDelCapitulo(n));

/** Who plays: holds a direction for a while, at so many frames per second. */
function manejar(n: Nave, mundo: Tramo, segundos: number, mando: Mando, porSegundo = 60): void {
  for (let i = 0; i < segundos * porSegundo; i++) volar(n, mando, mundo, 1 / porSegundo);
}

/** Who follows the lights at full speed: always toward the way, a little ahead. */
function seguirLasLuces(n: Nave, mundo: Tramo): { segundos: number; luces: number } {
  const prendidas = new Set<number>();
  let segundos = 0;
  while (segundos < 120 && !(n.cerca === 1 && n.altura < 110)) {
    const { avance } = enElCamino(mundo.camino, n.x, n.y);
    const meta = mundo.camino[Math.min(mundo.camino.length - 1, Math.floor(avance) + 2)];
    const x = meta.x - n.x;
    const y = meta.y - n.y;
    const d = Math.hypot(x, y) || 1;
    const c = Math.cos(n.arriba);
    const s = Math.sin(n.arriba);
    const alFinal = avance > mundo.camino.length - 1.6;
    volar(
      n,
      alFinal ? { x: 0, y: 1 } : { x: (x * c + y * s) / d, y: (y * c - x * s) / d },
      mundo,
      1 / 60,
    );
    for (const i of [Math.floor(avance), Math.ceil(avance)]) {
      const luz = mundo.camino[i];
      if (luz && Math.hypot(luz.x - n.x, luz.y - n.y) < ALCANCE_DE_LA_LUZ && !prendidas.has(i)) {
        prendidas.add(i);
        n.impulso = 1;
      }
    }
    segundos += 1 / 60;
  }
  return { segundos, luces: prendidas.size / mundo.camino.length };
}

describe('flying low over the base', () => {
  const mundo = tramoDe(charlaDel(2), false);

  it('holding "right" goes all the way around and comes back to the same place', () => {
    const n = naveEn(0, -200, mundo);
    let lejos = 0;
    for (let i = 0; i < 60 * 40; i++) {
      volar(n, { x: 1, y: 0 }, mundo, 1 / 60);
      lejos = Math.max(lejos, Math.abs(n.altura - 200));
    }
    expect(n.arriba).toBeGreaterThan(2 * Math.PI);
    expect(lejos).toBeLessThan(6);
  });

  it('the ground brakes: diving at full speed never touches it', () => {
    const n = naveEn(0, -600, mundo);
    let masBaja = Infinity;
    for (let i = 0; i < 60 * 6; i++) {
      volar(n, { x: 0, y: 1 }, mundo, 1 / 60);
      masBaja = Math.min(masBaja, n.altura);
    }
    expect(masBaja).toBeGreaterThanOrEqual(ALTURA_MINIMA - 0.01);
    expect(n.altura).toBeLessThan(ALTURA_MINIMA + 8);
  });

  it('letting go, the ship stops and floats: it neither falls nor drifts', () => {
    const n = naveEn(0, -200, mundo);
    manejar(n, mundo, 2, { x: 1, y: -0.2 });
    manejar(n, mundo, 5, SIN_MANDO);
    const { x, y } = n;
    manejar(n, mundo, 10, SIN_MANDO);
    expect(Math.hypot(n.x - x, n.y - y)).toBeLessThan(1);
  });

  it('is the same flight at 165 frames per second and at 60', () => {
    const vuelos = [60, 165].map((porSegundo) => {
      const n = naveEn(0, -200, mundo);
      manejar(n, mundo, 1, { x: 1, y: 0 }, porSegundo);
      manejar(n, mundo, 3, { x: 0.4, y: -1 }, porSegundo);
      manejar(n, mundo, 2, SIN_MANDO, porSegundo);
      return n;
    });
    expect(Math.hypot(vuelos[0].x - vuelos[1].x, vuelos[0].y - vuelos[1].y)).toBeLessThan(40);
  });
});

describe('flying low over what was built by hand', () => {
  const llano = tramoDe(charlaDel(2), false);
  /** A cliff as high as they get, a hole and a wide mountain. */
  const terreno = Array.from({ length: MUESTRAS }, (_, i) =>
    i > 260 && i < 266 ? 190 : i > 400 && i < 440 ? -70 : i > 600 && i < 700 ? 150 : 0,
  );
  const alturas = sueloParaVolar(terreno);
  const suelo = (a: number): number => alturaEn(alturas, (a / (2 * Math.PI)) * MUESTRAS);
  const [base, ...resto] = llano.planetas;
  const mundo = { ...llano, planetas: [{ ...base, suelo }, ...resto] };
  const sobreElSuelo = (n: Nave): number =>
    n.altura - sueloDe(mundo.planetas[0], Math.atan2(n.x - base.x, base.y - n.y));

  for (const porSegundo of [30, 165])
    it(`the belly never goes into a hill, at ${porSegundo} frames per second`, () => {
      const n = naveEn(0, -ALTURA_MINIMA, mundo);
      let masBaja = Infinity;
      for (let i = 0; i < porSegundo * 40; i++) {
        volar(n, { x: 0.9, y: 0.4 }, mundo, 1 / porSegundo);
        masBaja = Math.min(masBaja, sobreElSuelo(n));
      }
      expect(n.arriba).toBeGreaterThan(2 * Math.PI);
      expect(masBaja).toBeGreaterThanOrEqual(ALTURA_MINIMA - 1);
    });

  it('high enough, the hills go by below without moving the ship', () => {
    const n = naveEn(0, -640, mundo);
    let lejos = 0;
    for (let i = 0; i < 60 * 14; i++) {
      volar(n, { x: 1, y: 0 }, mundo, 1 / 60);
      lejos = Math.max(lejos, Math.abs(n.altura - 640));
    }
    const enLoLlano = naveEn(0, -640, llano);
    let suyo = 0;
    for (let i = 0; i < 60 * 14; i++) {
      volar(enLoLlano, { x: 1, y: 0 }, llano, 1 / 60);
      suyo = Math.max(suyo, Math.abs(enLoLlano.altura - 640));
    }
    expect(Math.abs(lejos - suyo)).toBeLessThan(12);
  });
});

describe('the way to the next planet', () => {
  for (const capitulo of [2, 3])
    for (const vertical of [false, true]) {
      const pantalla = vertical ? 'on a phone' : 'on a wide screen';

      it(`chapter ${capitulo}, ${pantalla}: following the lights lasts what its talk lasts`, () => {
        const mundo = tramoDe(charlaDel(capitulo), vertical);
        const { segundos, luces } = seguirLasLuces(naveEn(0, -200, mundo), mundo);
        const charla = charlaDel(capitulo) / 1000;
        expect(luces).toBeGreaterThan(0.9);
        expect(segundos).toBeGreaterThan(charla * 0.85);
        expect(segundos).toBeLessThan(charla * 1.2);
      });

      it(`chapter ${capitulo}, ${pantalla}: lost in space, the wind brings the ship back`, () => {
        const mundo = tramoDe(charlaDel(capitulo), vertical);
        for (const mando of [
          { x: 0, y: -1 },
          { x: -1, y: 0 },
          { x: 0, y: 1 },
        ]) {
          const medio = mundo.camino[Math.floor(mundo.camino.length / 2)];
          const n = naveEn(medio.x, medio.y, mundo);
          manejar(n, mundo, 60, mando);
          expect(enElCamino(mundo.camino, n.x, n.y).lejos).toBeLessThan(2000);
        }
      });
    }

  it('leaves from over the ground and ends over the other planet', () => {
    const mundo = tramoDe(charlaDel(2), false);
    const alturas = mundo.camino.map((p) => naveEn(p.x, p.y, mundo).altura);
    expect(Math.min(...alturas)).toBeGreaterThan(150);
    expect(naveEn(mundo.camino.at(-1)!.x, mundo.camino.at(-1)!.y, mundo).cerca).toBe(1);
  });
});

describe('the camera', () => {
  it('sees a planet where it is when it is near, and never beyond the screen when it is far', () => {
    const media = { x: 860, y: 340 };
    expect(enElCielo(0, 960, 900, media)).toEqual({ x: 0, y: 960, escala: 1 });
    let antes = Infinity;
    for (let d = 900; d < 40000; d += 250) {
      const { x, escala } = enElCielo(d, 0, 750, media);
      expect(x - escala * 750).toBeLessThan(media.x);
      expect(escala).toBeLessThanOrEqual(antes);
      antes = escala;
    }
  });

  it('the ground does not cut a planet far away, unless it is setting', () => {
    const suelo = { x: 0, y: 900, radio: 750 };
    const alLado = { x: -700, y: 420, escala: 0.1 };
    const y = sobreElHorizonte(alLado, 90, suelo);
    expect(Math.hypot(alLado.x, y - suelo.y) - suelo.radio).toBeGreaterThan(90);
    expect(sobreElHorizonte({ ...alLado, y: 0 }, 90, suelo)).toBe(0);
    expect(sobreElHorizonte({ x: -100, y: 300, escala: 0.1 }, 90, suelo)).toBe(300);
  });

  it('steps back as it climbs, and is at full size over the ground', () => {
    expect(zoomA(100)).toBe(1);
    expect(zoomA(3000)).toBeCloseTo(0.62);
    expect(apego(100)).toBe(1);
    expect(apego(3000)).toBe(0);
  });

  it('what follows catches up without passing what it follows', () => {
    const m: Movil = { x: 0, y: 0, vx: 0, vy: 0 };
    for (let i = 1; i <= 240; i++) {
      perseguir(m, i * 5, 0, 300, 0, 6, 1 / 60);
      expect(m.x).toBeLessThanOrEqual(i * 5 + 0.01);
    }
    expect(m.x).toBeGreaterThan(1199);
  });

  it('a point over a planet is found again by its angle and its height', () => {
    const p = sobre(LA_BASE, 1.2, 300);
    const n = naveEn(p.x, p.y, tramoDe(charlaDel(2), false));
    expect(n.arriba).toBeCloseTo(1.2);
    expect(n.altura).toBeCloseTo(300);
  });
});

describe('two twin planets', () => {
  const [, uno, otro] = tramoDe(33_000, false, true).planetas;
  const media = { x: 690, y: 360 };
  const ZOOM = 0.62;
  const verDesde = (x: number, y: number) => {
    const vistos = [uno, otro].map((p) =>
      enElCielo((p.x - x) * ZOOM, (p.y - y) * ZOOM, p.radio * ZOOM, media),
    );
    const lejos = [uno, otro].map((p) => Math.hypot(p.x - x, p.y - y) - p.radio);
    return dePares(
      [vistos[0], vistos[1]],
      [lejos[0], lejos[1]],
      { x: (otro.x - uno.x) * ZOOM, y: (otro.y - uno.y) * ZOOM },
      uno.radio * ZOOM,
      media.x,
    );
  };

  it('are the same planet twice, without touching', () => {
    expect(otro.radio).toBe(uno.radio);
    expect(uno.x - otro.x).toBeGreaterThan(2 * uno.radio);
  });

  it('are both in sight all the way, next to each other', () => {
    for (let x = 0; x < otro.x - 3000; x += 500) {
      const [a, b] = verDesde(x, -2000);
      const radio = uno.radio * ZOOM * a.escala;
      expect(Math.hypot(a.x - b.x, a.y - b.y), `from ${x}`).toBeGreaterThan(2 * radio);
      for (const p of [a, b]) expect(Math.abs(p.x), `from ${x}`).toBeLessThan(media.x);
    }
  });

  it('close by, each one is exactly where it is', () => {
    for (const p of [uno, otro]) {
      const [a, b] = verDesde(p.x, p.y - p.radio - 200);
      expect(a.escala).toBe(1);
      expect(a.x).toBeCloseTo((uno.x - p.x) * ZOOM);
      expect(b.x).toBeCloseTo((otro.x - p.x) * ZOOM);
    }
  });

  it('do not jump when one is as far as the other', () => {
    const medio = (uno.x + otro.x) / 2;
    for (let x = medio - 900; x < medio + 900; x += 10) {
      const [antes] = verDesde(x, -2600);
      const [ahora] = verDesde(x + 10, -2600);
      expect(Math.abs(ahora.x - antes.x), `at ${x - medio}`).toBeLessThan(26);
    }
  });
});

describe('the talk of the trip', () => {
  for (const capitulo of [2, 3])
    it(`chapter ${capitulo}: the same lines of its cinematic, in order, each with its place`, () => {
      const turnos = turnosDelCapitulo(capitulo);
      expect(turnos.map((t) => t.id)).toEqual(cinematicaDe(capitulo)!.lineas.map((l) => l.id));
      expect(turnos[0].desde).toBe(0);
      expect(turnos.at(-1)!.desde).toBeLessThan(0.86);
      for (let i = 1; i < turnos.length; i++)
        expect(turnos[i].desde).toBeGreaterThan(turnos[i - 1].desde);
    });
});

describe('the stars, by groups', () => {
  const estrellas = Array.from({ length: 90 }, (_, i) => ({
    x: azar(i * 3 + 1) * 3396,
    y: azar(i * 5 + 2) * 1000,
  }));

  it('every star is in one group, and no group has more than what was asked', () => {
    const racimos = enRacimos(estrellas, 3);
    expect(racimos.flat()).toHaveLength(90);
    expect(new Set(racimos.flat()).size).toBe(90);
    for (const r of racimos) {
      expect(r.length).toBeGreaterThan(0);
      expect(r.length).toBeLessThanOrEqual(3);
    }
  });

  it('they are neighbors: together, the groups cover a small part of the sky', () => {
    const ancho = (v: number[]): number => Math.max(...v) - Math.min(...v);
    const cubren = enRacimos(estrellas, 3)
      .map((r) => ancho(r.map((e) => e.x)) * ancho(r.map((e) => e.y)))
      .reduce((a, b) => a + b, 0);
    expect(cubren).toBeLessThan(3396 * 1000 * 0.35);
  });
});

describe('going around the crew', () => {
  const naves = { x: 0, y: 0, radio: 100 };
  const siempre = (): boolean => true;

  it('straight ahead when nobody is in between', () => {
    const hasta = { x: 400, y: -300 };
    expect(rodear({ x: -400, y: -300 }, hasta, naves, siempre)).toBe(hasta);
    expect(rodear({ x: 150, y: 0 }, hasta, naves, siempre)).toBe(hasta);
  });

  it('by the side the way already leans to, out of the circle', () => {
    const porArriba = rodear({ x: -400, y: -20 }, { x: 400, y: -20 }, naves, siempre);
    expect(porArriba.y).toBeLessThan(-100);
    const porAbajo = rodear({ x: -400, y: 20 }, { x: 400, y: 20 }, naves, siempre);
    expect(porAbajo.y).toBeGreaterThan(100);
  });

  it('by the other side when that one is out of sight', () => {
    const p = rodear({ x: -400, y: -20 }, { x: 400, y: -20 }, naves, (q) => q.y > -100);
    expect(p.y).toBeGreaterThan(100);
  });

  it('step by step, it gets there and never goes in', () => {
    const p = { x: -400, y: 6 };
    const hasta = { x: 400, y: 0 };
    let masCerca = Infinity;
    for (let i = 0; i < 400; i++) {
      const va = rodear(p, hasta, naves, siempre);
      const falta = Math.hypot(va.x - p.x, va.y - p.y) || 1;
      p.x += ((va.x - p.x) / falta) * Math.min(falta, 5);
      p.y += ((va.y - p.y) / falta) * Math.min(falta, 5);
      masCerca = Math.min(masCerca, Math.hypot(p.x, p.y));
    }
    expect(Math.hypot(p.x - hasta.x, p.y - hasta.y)).toBeLessThan(6);
    expect(masCerca).toBeGreaterThan(95);
  });
});

describe('where Angie waits for them', () => {
  const G = Math.PI / 180;
  const hay = [-27, -17.5, 25, 34, 44];

  it('anywhere they land, she stands on nothing and nobody', () => {
    for (let capitan = -40; capitan <= 40; capitan += 2.5) {
      const ocupados: Ocupado[] = [
        [capitan * G, 18 * G],
        ...hay.map((a): Ocupado => [a * G, 12.5 * G]),
      ];
      const a = dondePararse((capitan + 18) * G, ocupados);
      for (const [o, sitio] of ocupados)
        expect(Math.abs(a - o)).toBeGreaterThanOrEqual(sitio - 1e-3);
    }
  });

  it('right where she wanted when it is free', () => {
    expect(dondePararse(10 * G, [[-20 * G, 12.5 * G]])).toBe(10 * G);
  });

  it('stays there until somebody comes to it', () => {
    const ella = 20 * G;
    expect(dondePararse(ella, [[0, 18 * G]])).toBe(ella);
    const corrida = dondePararse(ella, [[5 * G, 18 * G]]);
    expect(corrida).toBeGreaterThan(ella);
    expect(corrida / G).toBeLessThan(24.5);
  });
});

describe('the room the crew takes', () => {
  it('holds the three of them, with the margin around', () => {
    const naves = [
      { x: 0, y: 0 },
      { x: -100, y: 40 },
      { x: -100, y: -40 },
    ];
    const { x, y, radio } = circuloDe(naves, 25);
    expect(y).toBe(0);
    for (const n of naves)
      expect(Math.hypot(n.x - x, n.y - y) + 25).toBeLessThanOrEqual(radio + 1e-9);
    expect(radio).toBeLessThan(100);
  });
});

describe('a free place next to the crew', () => {
  const crew = { x: 0, y: 0, radio: 100 };
  const cabeEntre = (izquierda: number, derecha: number) => (p: { x: number; y: number }) => ({
    x: Math.min(derecha, Math.max(izquierda, p.x)),
    y: p.y,
  });

  it('where she wanted, when it is free', () => {
    const quiere = { x: -180, y: 20 };
    expect(alLado({ x: 0, y: -150 }, quiere, crew, (p) => p)).toEqual(quiere);
  });

  it('never on top of them because the screen ends', () => {
    const cabe = cabeEntre(-60, 300);
    const p = alLado({ x: -60, y: -90 }, { x: -180, y: 0 }, crew, cabe);
    expect(Math.hypot(p.x, p.y)).toBeGreaterThanOrEqual(100);
    expect(cabe(p)).toEqual(p);
    // The closest one: over them, where she already was, and not across.
    expect(p.y).toBeLessThan(0);
    expect(p.x).toBeLessThan(40);
  });

  it('stays where it fits when nothing is free', () => {
    const cabe = () => ({ x: 10, y: 10 });
    expect(alLado({ x: 0, y: 0 }, { x: 5, y: 5 }, crew, cabe)).toEqual({ x: 10, y: 10 });
  });
});
