import {
  PORTE_QUIETO,
  SIN_MANDO,
  VELOCIDAD_DE_CRUCERO,
  acomodar,
  conElCamino,
  dejarEstela,
  dibujoDe,
  enLaEstela,
  naveEn,
  prenderLuz,
  volar,
  vuelta,
  type Estela,
  type Mando,
  type Mundo,
  type Nave,
} from './vuelo-fisica';

const DT = 1 / 120;
const DERECHA: Mando = { x: 1, y: 0 };
const IZQUIERDA: Mando = { x: -1, y: 0 };

/** A planet far below and a way that goes straight to the right. */
const MUNDO: Mundo = {
  planetas: [{ x: 0, y: 20_000, radio: 900 }],
  camino: Array.from({ length: 60 }, (_, i) => ({ x: i * 360, y: 0 })),
};

function enElEspacio(x = 3600, y = 0): Nave {
  const n = naveEn(x, y, MUNDO);
  n.arriba = 0;
  n.nariz = 0;
  return n;
}
/** Holds a direction until something happens, and tells how long it took. */
function hasta(n: Nave, mando: Mando, pasa: (n: Nave) => boolean): number {
  let t = 0;
  for (; t < 6 && !pasa(n); t += DT) volar(n, mando, MUNDO, DT);
  return t;
}
const rapidez = (n: Nave): number => Math.hypot(n.vx, n.vy);

describe('how the ship answers', () => {
  it('is at speed in a moment, and stops soon after the hand lets go', () => {
    const n = enElEspacio();
    expect(hasta(n, DERECHA, () => n.vx > VELOCIDAD_DE_CRUCERO * 0.9)).toBeLessThan(0.45);
    hasta(n, DERECHA, () => n.vx > VELOCIDAD_DE_CRUCERO * 0.99);
    const { x } = n;
    expect(hasta(n, SIN_MANDO, () => rapidez(n) < 95)).toBeLessThan(0.8);
    expect(n.x - x).toBeLessThan(320);
  });

  it('turns in a curve: the nose goes first and the ship flies where it points', () => {
    const n = enElEspacio();
    hasta(n, DERECHA, () => n.vx > 900);
    volar(n, { x: 0, y: -1 }, MUNDO, 0.12);
    expect(n.nariz).toBeLessThan(-0.05);
    expect(n.nariz).toBeGreaterThan(-Math.PI / 2);
    const tarda = hasta(n, { x: 0, y: -1 }, () => n.vy < -900);
    expect(tarda).toBeGreaterThan(0.3);
    expect(tarda).toBeLessThan(1.1);
    expect(Math.abs(vuelta(Math.atan2(n.vy, n.vx) - n.nariz))).toBeLessThan(0.15);
  });

  it('turns around by above, whichever way it was facing', () => {
    for (const [antes, ahora] of [
      [DERECHA, IZQUIERDA],
      [IZQUIERDA, DERECHA],
    ]) {
      const n = enElEspacio();
      for (let t = 0; t < 1.5; t += DT) volar(n, antes, MUNDO, DT);
      let masArriba = 0;
      hasta(n, ahora, () => {
        masArriba = Math.min(masArriba, Math.sin(n.nariz));
        return n.vx * ahora.x > 850;
      });
      expect(masArriba).toBeLessThan(-0.95);
    }
  });

  it('floating, it levels its nose', () => {
    const n = enElEspacio();
    for (let t = 0; t < 1; t += DT) volar(n, { x: 0.6, y: -0.8 }, MUNDO, DT);
    for (let t = 0; t < 3; t += DT) volar(n, SIN_MANDO, MUNDO, DT);
    expect(Math.abs(vuelta(n.nariz - n.arriba))).toBeLessThan(0.02);
  });

  it('to settle it moves without turning its nose', () => {
    const n = enElEspacio();
    for (let t = 0; t < 1; t += DT) volar(n, { x: 0, y: 0.35, posa: true }, MUNDO, DT);
    expect(n.vy).toBeGreaterThan(200);
    expect(Math.abs(vuelta(n.nariz - n.arriba))).toBeLessThan(0.02);
  });
});

describe('the lights in a row', () => {
  it('each one makes it faster, and missing one does not lose everything', () => {
    const n = enElEspacio();
    hasta(n, DERECHA, () => n.vx > VELOCIDAD_DE_CRUCERO * 0.98);
    for (let i = 0; i < 12; i++) {
      prenderLuz(n);
      for (let t = 0; t < 0.3; t += DT) volar(n, DERECHA, MUNDO, DT);
    }
    expect(n.impulso).toBe(1);
    expect(n.vx).toBeGreaterThan(VELOCIDAD_DE_CRUCERO * 1.4);
    for (let t = 0; t < 0.36; t += DT) volar(n, DERECHA, MUNDO, DT);
    expect(n.impulso).toBeGreaterThan(0.7);
    for (let t = 0; t < 4; t += DT) volar(n, DERECHA, MUNDO, DT);
    expect(n.impulso).toBeLessThan(0.05);
    expect(n.vx).toBeGreaterThan(VELOCIDAD_DE_CRUCERO * 0.98);
  });
});

describe('the arrows and the way', () => {
  const CUESTA = Array.from({ length: 60 }, (_, i) => ({ x: i * 330, y: -i * 145 }));
  const angulo = ({ x, y }: Mando): number => Math.atan2(y, x);

  it('lean to the way when they go more or less with it, and still do not fly alone', () => {
    const n = enElEspacio(CUESTA[10].x, CUESTA[10].y);
    const sube = angulo({ x: 330, y: -145 });
    const va = angulo(conElCamino(DERECHA, n, CUESTA));
    expect(va).toBeLessThan(sube * 0.3);
    expect(va).toBeGreaterThan(sube * 0.7);
  });

  it('ask what they ask when it is somewhere else', () => {
    const n = enElEspacio(CUESTA[10].x, CUESTA[10].y);
    for (const mando of [IZQUIERDA, { x: 0, y: 1 }]) {
      const va = conElCamino(mando, n, CUESTA);
      expect(va.x).toBeCloseTo(mando.x);
      expect(va.y).toBeCloseTo(mando.y);
    }
    const lejos = conElCamino(DERECHA, enElEspacio(CUESTA[10].x, CUESTA[10].y - 1200), CUESTA);
    expect(lejos.y).toBeCloseTo(0);
  });
});

describe('how the ships are drawn', () => {
  it('next to the ground the nose does not point at it', () => {
    const p = { ...PORTE_QUIETO };
    for (const abajo of [Math.PI / 2 - 0.1, Math.PI / 2 + 0.1]) {
      acomodar(p, abajo, 0, 64, 1, DT);
      expect(Math.sin(p.angulo)).toBeLessThan(0.2);
      expect(Math.sign(Math.cos(p.angulo))).toBe(Math.sign(Math.cos(abajo)));
    }
    acomodar(p, Math.PI / 2 - 0.1, 0, 900, 1, DT);
    expect(p.angulo).toBeCloseTo(Math.PI / 2 - 0.1);
  });

  it('rolling over, it is never as thin as paper', () => {
    const p = { ...PORTE_QUIETO };
    let masFina = 1;
    for (let t = 0; t < 0.6; t += DT) {
      acomodar(p, Math.PI, 4, 900, 1, DT);
      masFina = Math.min(masFina, Math.abs(Number(/scaleY\((.*)\)/.exec(dibujoDe(p))![1])));
    }
    expect(p.lado).toBe(-1);
    expect(masFina).toBeGreaterThan(0.4);
  });
});

describe('the trail of the captain', () => {
  it('who follows goes by where the captain went, corner and all', () => {
    const estela: Estela = Array.from({ length: 32 }, (_, i) => ({ x: -i * 14, y: 0 }));
    for (let i = 1; i <= 6; i++) dejarEstela(estela, { x: 0, y: -i * 14 });
    const n = { x: 0, y: -90 };
    const cerca = enLaEstela(estela, n, 50);
    expect(cerca.x).toBeCloseTo(0);
    expect(cerca.y).toBeCloseTo(-40);
    expect(cerca.hacia).toBeCloseTo(-Math.PI / 2);
    const atras = enLaEstela(estela, n, 130);
    expect(atras.y).toBeCloseTo(0);
    expect(atras.x).toBeCloseTo(-40);
    expect(atras.hacia).toBeCloseTo(0);
  });

  it('stopping, nobody catches up with it', () => {
    const estela: Estela = Array.from({ length: 32 }, (_, i) => ({ x: -i * 14, y: 0 }));
    for (let i = 0; i < 50; i++) dejarEstela(estela, { x: 3, y: 0 });
    expect(estela).toHaveLength(32);
    expect(enLaEstela(estela, { x: 3, y: 0 }, 112).x).toBeCloseTo(-109);
  });
});
