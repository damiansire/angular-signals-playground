import {
  caminoDeHaz,
  caminoDeMechon,
  mechonesDe,
  cuerpoQueSeDisuelve,
  curvaBezier,
  DISOLUCION_MS,
  ejeHaciaElSol,
  ejeRecto,
  FASES_DE_LA_DISOLUCION,
  FIN_DE_LA_DISOLUCION,
  faseDeLaDisolucion,
  hacesDeLuz,
  type HacesDeLuz,
  VIAJE_AL_SOL_MS,
} from './haces-de-luz';

describe('la disolución en haces de luz', () => {
  const F = FASES_DE_LA_DISOLUCION;
  const instantes = Array.from({ length: 141 }, (_, i) => i / 140);

  it('dura lo pedido y recorre las seis fases en orden', () => {
    expect(DISOLUCION_MS).toBe(1400);
    expect(faseDeLaDisolucion(0.1)).toBe('inicio');
    expect(faseDeLaDisolucion(0.2)).toBe('resonancia');
    expect(faseDeLaDisolucion(0.5)).toBe('disolucion');
    expect(faseDeLaDisolucion(0.7)).toBe('haces');
    expect(faseDeLaDisolucion(0.9)).toBe('viaje');
    expect(faseDeLaDisolucion(FIN_DE_LA_DISOLUCION)).toBe('llegada');
  });

  it('el viaje al sol dura lo suyo, después del cuerpo, en el mismo reloj', () => {
    expect((FIN_DE_LA_DISOLUCION - F.viaje) * DISOLUCION_MS).toBeCloseTo(VIAJE_AL_SOL_MS, 5);
    expect(VIAJE_AL_SOL_MS).toBeGreaterThanOrEqual(1500);
    expect(F.llegada).toBeGreaterThan(1);
    expect(F.llegada).toBeLessThan(FIN_DE_LA_DISOLUCION);
  });

  it('cubic-bezier se lee como en CSS: extremos fijos y el estándar arranca rápido', () => {
    const curva = curvaBezier(0.4, 0, 0.2, 1);
    expect(curva(0)).toBe(0);
    expect(curva(1)).toBe(1);
    expect(curva(0.5)).toBeGreaterThan(0.7);
    const recta = curvaBezier(0.25, 0.25, 0.75, 0.75);
    expect(recta(0.3)).toBeCloseTo(0.3, 3);
  });

  it('al empezar cierra los ojos y sube 6px, sin perder ninguna parte', () => {
    const c = cuerpoQueSeDisuelve(F.resonancia);
    expect(c.levita).toBeCloseTo(6, 5);
    expect(c.extremidades).toBe(1);
    expect(c.gema).toBe(1);
    expect(c.cristal).toBe(0);
    expect(cuerpoQueSeDisuelve(0).levita).toBe(0);
  });

  it('en la resonancia se vuelve cristal y brilla, con brazos y piernas todavía ahí', () => {
    const c = cuerpoQueSeDisuelve(F.disolucion);
    expect(c.cristal).toBe(1);
    expect(c.resplandor).toBe(1);
    expect(c.aristas).toBeGreaterThan(0.9);
    expect(c.extremidades).toBeGreaterThan(0.8);
    expect(c.extremidades).toBeLessThan(1);
    expect(c.gema).toBe(1);
  });

  it('manos y pies se van antes que el cuerpo: nunca quedan flotando solos', () => {
    for (const t of instantes) {
      const c = cuerpoQueSeDisuelve(t);
      expect(c.extremidades, `t=${t}`).toBeLessThanOrEqual(c.gema + 1e-9);
    }
  });

  it('la gema se va estirándose hasta 1.15 y la cara se va última', () => {
    const fin = cuerpoQueSeDisuelve(F.haces);
    expect(fin.gema).toBeCloseTo(0, 5);
    expect(fin.estira).toBeCloseTo(1.15, 5);
    for (const t of instantes) {
      const c = cuerpoQueSeDisuelve(t);
      expect(c.cara, `t=${t}`).toBeGreaterThanOrEqual(c.gema - 1e-9);
    }
    expect(cuerpoQueSeDisuelve(F.haces + 0.02).cara).toBeCloseTo(0, 5);
  });

  it('los mechones crecen en la disolución y ya no están cuando quedan solo los haces', () => {
    expect(cuerpoQueSeDisuelve(F.resonancia).mechonesVisibles).toBe(0);
    expect(cuerpoQueSeDisuelve(0.5).mechonesVisibles).toBeGreaterThan(0.9);
    expect(cuerpoQueSeDisuelve(0.75).mechonesVisibles).toBe(0);
  });

  describe('cada mechón', () => {
    const contorno = [
      { x: 0, y: -100 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
      { x: -100, y: 0 },
    ];
    const mechones = mechonesDe(contorno, { x: 0, y: 0 }, 12);

    it('nace en el borde de la gema y mira hacia afuera', () => {
      for (const m of mechones) {
        expect(Math.abs(m.raiz.x) + Math.abs(m.raiz.y)).toBeCloseTo(100, 5);
        expect(m.raiz.x * m.afuera.x + m.raiz.y * m.afuera.y).toBeGreaterThan(0);
      }
    });

    it('sale igual cada vez: con semilla', () => {
      expect(mechonesDe(contorno, { x: 0, y: 0 }, 12)).toEqual(mechones);
    });

    it('envuelve a Angie: unos van delante y otros detrás', () => {
      expect(mechones.some((m) => m.delante)).toBe(true);
      expect(mechones.some((m) => !m.delante)).toBe(true);
    });

    it('no existe antes de su turno y, crecido, es una forma cerrada que sube', () => {
      const m = { ...mechones[3], retraso: 0.3 };
      expect(caminoDeMechon(m, 0.2, 0, 0)).toBe('');
      const d = caminoDeMechon(m, 1, 0, 0);
      expect(d.endsWith('Z')).toBe(true);
      const ys = [...d.matchAll(/-?\d+(?:\.\d+)?/g)]
        .map((x) => Number(x[0]))
        .filter((_, i) => i % 2);
      expect(Math.min(...ys)).toBeLessThan(m.raiz.y - m.largo * 0.5);
    });

    it('al soltarse sube con los demás', () => {
      const m = mechones[0];
      const quieto = caminoDeMechon(m, 1, 0, 0);
      const suelto = caminoDeMechon(m, 1, 1, 0);
      const alto = (d: string): number => Number(d.slice(1).split(' ')[1].split('Q')[0]);
      expect(alto(suelto)).toBeLessThan(alto(quieto) - 100);
    });
  });

  it('los haces no existen antes de la disolución y nacen de su centro', () => {
    expect(hacesDeLuz(F.disolucion, 300, 900).opacidad).toBe(0);
    expect(hacesDeLuz(0.44, 300, 900).opacidad).toBe(0);
    const naciendo = hacesDeLuz(0.52, 300, 900);
    expect(naciendo.base).toBe(0);
    expect(naciendo.largo).toBeGreaterThan(0);
    expect(naciendo.opacidad).toBeGreaterThan(0);
  });

  // One instant per frame at 60 fps, from closing her eyes until the sun has swallowed them.
  const viaje = Array.from(
    { length: Math.ceil((FIN_DE_LA_DISOLUCION * DISOLUCION_MS) / 16) + 1 },
    (_, i) => Math.min(FIN_DE_LA_DISOLUCION, (i * 16) / DISOLUCION_MS),
  );

  it('la luz no salta: de un cuadro al siguiente la cabeza de los haces se mueve poco', () => {
    let antes = hacesDeLuz(F.disolucion, 300, 900);
    for (const t of viaje.filter((x) => x > F.disolucion && x <= F.llegada)) {
      const h = hacesDeLuz(t, 300, 900);
      expect(Math.abs(h.base + h.largo - (antes.base + antes.largo)), `t=${t}`).toBeLessThan(80);
      antes = h;
    }
  });

  it('the braid never jolts: tail and head change speed a little from one frame to the next', () => {
    const cuadros = viaje
      .filter((x) => x >= F.haces && x <= F.llegada)
      .map((t) => ({
        t,
        h: hacesDeLuz(t, 300, 900),
      }));
    for (const extremo of [(h: HacesDeLuz) => h.base, (h: HacesDeLuz) => h.base + h.largo]) {
      for (let i = 2; i < cuadros.length; i++) {
        const antes = extremo(cuadros[i - 1].h) - extremo(cuadros[i - 2].h);
        const ahora = extremo(cuadros[i].h) - extremo(cuadros[i - 1].h);
        expect(Math.abs(ahora - antes), `t=${cuadros[i].t}`).toBeLessThan(300 * 0.015);
      }
    }
  });

  it('antes de partir siguen trenzándose como antes, sobre ella', () => {
    const juntos = hacesDeLuz(F.viaje, 300, 900);
    expect(juntos.base + juntos.largo).toBeCloseTo(300 * 1.5, 0);
    expect(juntos.vueltas).toBeCloseTo(1.1, 5);
  });

  it('al llegar la cabeza está en el sol, más fina, con menos vaivén y todavía trenzada', () => {
    const juntos = hacesDeLuz(F.viaje, 300, 900);
    const llegan = hacesDeLuz(F.llegada, 300, 900);
    expect(llegan.base + llegan.largo).toBeCloseTo(900, 0);
    expect(llegan.grosor).toBeLessThan(juntos.grosor * 0.5);
    expect(llegan.amplitud).toBeLessThan(juntos.amplitud * 0.5);
    expect(llegan.amplitud).toBeGreaterThan(0);
    expect(llegan.opacidad).toBe(1);
  });

  it('antes de salir se juntan en un manojo, y en el viaje se estiran con la velocidad', () => {
    const juntos = hacesDeLuz(F.viaje, 300, 900);
    const manojo = hacesDeLuz(F.viaje + 0.35, 300, 900);
    expect(manojo.largo).toBeLessThan(juntos.largo * 0.75);
    const enCamino = hacesDeLuz((F.viaje + 0.15 + F.llegada) / 2, 300, 900);
    expect(enCamino.largo).toBeGreaterThan(manojo.largo);
    expect(enCamino.vueltas).toBeGreaterThanOrEqual(1.1);
  });

  it('la cola nunca vuelve hacia ella, aunque se estiren', () => {
    let cola = hacesDeLuz(F.haces + 0.05, 300, 900).base;
    for (const t of viaje.filter((x) => x > F.haces + 0.05)) {
      const h = hacesDeLuz(t, 300, 900);
      expect(h.base, `t=${t}`).toBeGreaterThanOrEqual(cola - 1e-6);
      cola = h.base;
    }
  });

  it('el sol se los traga: la cola entra última y se apagan', () => {
    const fin = hacesDeLuz(FIN_DE_LA_DISOLUCION, 300, 900);
    expect(fin.largo).toBeCloseTo(0, 5);
    expect(fin.opacidad).toBe(0);
    expect(fin.base).toBeCloseTo(900, 0);
    let cola = hacesDeLuz(F.llegada, 300, 900).base;
    for (const t of viaje.filter((x) => x > F.llegada)) {
      const h = hacesDeLuz(t, 300, 900);
      expect(h.base).toBeGreaterThanOrEqual(cola - 1e-9);
      expect(h.base + h.largo).toBeCloseTo(900, 0);
      cola = h.base;
    }
  });

  it('con el sol cerca igual se van: nunca vuelven hacia ella', () => {
    const h = hacesDeLuz(F.llegada, 300, 50);
    expect(h.base + h.largo).toBeGreaterThan(300 * 1.5);
  });

  it('cada haz es una espiral que sube, y los tres se separan por su fase', () => {
    const h = hacesDeLuz(0.7, 300, 900);
    const centro = { x: 500, y: 800 };
    const eje = ejeRecto(centro, 900);
    const caminos = [0, 1, 2].map((k) => caminoDeHaz(eje, h, (k * Math.PI * 2) / 3));
    expect(new Set(caminos).size).toBe(3);
    const ys = caminos[0]
      .slice(1)
      .split(' L')
      .map((p) => Number(p.split(' ')[1]));
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeLessThan(ys[i - 1]);
    const xs = caminos[0]
      .slice(1)
      .split(' L')
      .map((p) => Number(p.split(' ')[0]));
    for (const x of xs) expect(Math.abs(x - centro.x)).toBeLessThanOrEqual(h.amplitud + 0.1);
  });

  describe('el camino al sol', () => {
    const centro = { x: 400, y: 700 };
    const sol = { x: 1100, y: 250 };
    const eje = ejeHaciaElSol(centro, sol, 40);

    it('sale de ella hacia arriba y termina en el sol', () => {
      const sale = eje.en(0);
      expect(sale.x).toBeCloseTo(centro.x, 5);
      expect(sale.y).toBeCloseTo(centro.y, 5);
      expect(sale.nx).toBeCloseTo(1, 1);
      expect(sale.ny).toBeCloseTo(0, 1);
      const llega = eje.en(eje.largo);
      expect(llega.x).toBeCloseTo(sol.x, 5);
      expect(llega.y).toBeCloseTo(sol.y, 5);
    });

    it('se mide en px a lo largo de la curva, sin saltos', () => {
      expect(eje.largo).toBeGreaterThan(Math.hypot(sol.x - centro.x, sol.y - centro.y));
      let antes = eje.en(0);
      for (let d = 10; d <= eje.largo; d += 10) {
        const p = eje.en(d);
        expect(Math.hypot(p.x - antes.x, p.y - antes.y)).toBeCloseTo(10, 0);
        expect(Math.hypot(p.nx, p.ny)).toBeCloseTo(1, 5);
        antes = p;
      }
    });

    it('sube alto por el cielo antes de bajar al sol, sin salirse por arriba', () => {
      let alto = centro.y;
      for (let d = 0; d <= eje.largo; d += 5) alto = Math.min(alto, eje.en(d).y);
      expect(alto).toBeLessThan(sol.y - 100);
    });

    it('cruza el cielo hacia el lado del sol y no se sale por arriba', () => {
      const xs: number[] = [];
      for (let d = 0; d <= eje.largo; d += 5) {
        const p = eje.en(d);
        expect(p.y).toBeGreaterThanOrEqual(40);
        xs.push(p.x);
      }
      for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] - 1e-6);
    });

    it('fuera de sus puntas se queda en ella o en el sol', () => {
      expect(eje.en(-50).y).toBeCloseTo(centro.y, 5);
      expect(eje.en(eje.largo + 50).x).toBeCloseTo(sol.x, 5);
    });

    it('los haces lo siguen: sus colas y cabezas caen sobre él', () => {
      const h = hacesDeLuz((F.viaje + F.llegada) / 2, 300, eje.largo);
      const puntos = caminoDeHaz(eje, h, 0)
        .slice(1)
        .split(' L')
        .map((p) => p.split(' ').map(Number));
      const [x0, y0] = puntos[0];
      const cola = eje.en(h.base);
      expect(Math.hypot(x0 - cola.x, y0 - cola.y)).toBeLessThanOrEqual(h.amplitud * 0.31 + 0.1);
      const [x1, y1] = puntos[puntos.length - 1];
      const cabeza = eje.en(h.base + h.largo);
      expect(Math.hypot(x1 - cabeza.x, y1 - cabeza.y)).toBeLessThanOrEqual(h.amplitud * 0.31 + 0.1);
    });
  });
});
