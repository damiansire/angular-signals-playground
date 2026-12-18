import type { Expresion } from '../components-draw/mascota-viva/expresiones';
import { IMPACTO } from '../libs/muelle';
import {
  ANCHO,
  CARAS_DE_LA_ESPERA,
  alturaDeColina,
  azar,
  caidaDeLaColina,
  caminoDeColina,
  caminoDeHaz,
  caminoDeMechon,
  mechonesDe,
  cuerpoQueSeDisuelve,
  curvaBezier,
  DISOLUCION_MS,
  ejeHaciaElSol,
  ejeRecto,
  estela,
  FASES_DE_LA_DISOLUCION,
  FIN_DE_LA_DISOLUCION,
  faseDeLaDisolucion,
  hacesDeLuz,
  type HacesDeLuz,
  estrellas,
  floresDeLadera,
  initInicioAngie,
  letrasDelDicho,
  letrasDelTitulo,
  loQueDuraDicho,
  loQueTardaEnEscribirse,
  rayosDelSol,
  juncos,
  matasDePasto,
  TECLA_MS,
  VIAJE_AL_SOL_MS,
  vozDeLaColina,
} from './inicio-angie';
import { LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE } from './intercambio-del-sol';
import { LO_QUE_DECIDE, LO_QUE_PRESIENTE } from './pensamientos-de-la-colina';
import { RESPIRO_MS } from './toque-de-dialogo';

/**
 * La pantalla de inicio es dibujo, pero lo que la sostiene son cuentas: el paisaje sale con semilla
 * (la misma escena en cada visita), Angie tiene que pisar la cima que el CSS supone, volverse luz
 * sin desarmarse y la luz apuntar al cielo. Eso se prueba como función pura.
 */
describe('inicio-angie', () => {
  describe('azar con semilla', () => {
    it('la misma semilla da la misma serie', () => {
      const a = azar(7);
      const b = azar(7);
      expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    });

    it('semillas distintas dan series distintas, siempre en [0, 1)', () => {
      const a = azar(1);
      const b = azar(2);
      const serie = Array.from({ length: 50 }, () => a());
      expect(serie).not.toEqual(Array.from({ length: 50 }, () => b()));
      expect(serie.every((v) => v >= 0 && v < 1)).toBe(true);
    });
  });

  describe('los globos escritos de a una letra', () => {
    it('la respuesta sigue la cuenta de un renglón al otro y no pierde letras', () => {
      const dicho = letrasDelDicho(LO_QUE_RESPONDE_ANGIE);
      expect(dicho.renglones.length).toBe(2);
      const indices = dicho.renglones.flat().flatMap((p) => p.letras.map((l) => l.i));
      expect(indices).toEqual(indices.map((_, k) => k));
      expect(dicho.letras).toBe(indices.length);
      expect(dicho.letras).toBe(LO_QUE_RESPONDE_ANGIE.replace(/\s/g, '').length);
    });

    it('un globo espera a terminar de escribirse, y nunca menos que su mínimo', () => {
      const largo = loQueTardaEnEscribirse(LO_QUE_RESPONDE_ANGIE, 100);
      expect(largo).toBeGreaterThan(letrasDelDicho(LO_QUE_RESPONDE_ANGIE).letras * TECLA_MS);
      expect(loQueTardaEnEscribirse('Hola', 1100)).toBe(1100);
    });

    it('cada globo de la colina, también los pensamientos, tiene su voz grabada', () => {
      for (const texto of [
        LO_QUE_PRESIENTE,
        LO_QUE_DICE_EL_SOL,
        LO_QUE_RESPONDE_ANGIE,
        LO_QUE_DECIDE,
      ]) {
        expect(vozDeLaColina(texto)?.archivo, texto).toMatch(/^voces\/.+\.mp3$/);
      }
      expect(vozDeLaColina(LO_QUE_PRESIENTE)?.archivo).toContain('voces/colina/');
    });

    it('un pensamiento no se pasa solo antes de que termine su voz', () => {
      const voz = vozDeLaColina(LO_QUE_PRESIENTE)!;
      expect(loQueDuraDicho(LO_QUE_PRESIENTE, 0)).toBeGreaterThan(voz.ms);
    });
  });

  describe('el título', () => {
    const titulo = letrasDelTitulo(
      ['Las aventuras de Angie', 'por el SignalVerso'],
      new Set(['SignalVerso']),
    );

    it('numera las letras de punta a punta, sin reiniciar en el segundo renglón', () => {
      const indices = titulo.flat().flatMap((p) => p.letras.map((l) => l.i));
      expect(indices).toEqual(indices.map((_, k) => k));
    });

    it('no pierde letras ni espacios de más', () => {
      const renglones = titulo.map((r) =>
        r.map((p) => p.letras.map((l) => l.c).join('')).join(' '),
      );
      expect(renglones).toEqual(['Las aventuras de Angie', 'por el SignalVerso']);
    });

    it('marca solo la palabra del acento', () => {
      const acentuadas = titulo
        .flat()
        .filter((p) => p.acento)
        .map((p) => p.letras.map((l) => l.c).join(''));
      expect(acentuadas).toEqual(['SignalVerso']);
    });
  });

  describe('los rayos del sol', () => {
    it('se reparten parejos y alternan largo y corto', () => {
      const rayos = rayosDelSol(12);
      expect(rayos.map((r) => r.angulo)).toEqual(rayos.map((_, i) => i * 30));
      expect(rayos.map((r) => r.corto)).toEqual(rayos.map((_, i) => i % 2 === 1));
    });
  });

  describe('la colina', () => {
    it('la cima está donde la pisa Angie: el CSS supone ~282 unidades desde abajo', () => {
      // `.ini__angie` usa `bottom: 282u`; si la colina cambia de forma, Angie flota o se hunde.
      expect(1080 - alturaDeColina(ANCHO / 2)).toBeCloseTo(282, -1);
    });

    it('el centro es lo más alto: Angie no queda en un pozo', () => {
      const cima = alturaDeColina(ANCHO / 2);
      for (const x of [200, 500, 1400, 1700]) {
        expect(alturaDeColina(x), `x = ${x}`).toBeGreaterThan(cima);
      }
    });

    it('el contorno cubre la pantalla de borde a borde y cierra por abajo', () => {
      const d = caminoDeColina();
      expect(d.startsWith('M-40 ')).toBe(true);
      expect(d.endsWith('Z')).toBe(true);
      expect(d).toContain(`L${ANCHO + 40} 1080`);
    });
  });

  describe('la piedra', () => {
    it('está en el centro, donde la colina no baja', () => {
      expect(caidaDeLaColina(0)).toBe(0);
      expect(caidaDeLaColina(100)).toBeCloseTo(
        alturaDeColina(ANCHO / 2 + 100) - alturaDeColina(ANCHO / 2),
        6,
      );
    });
  });

  describe('el pasto', () => {
    it('es el mismo en cada visita', () => {
      expect(matasDePasto(11, 20)).toEqual(matasDePasto(11, 20));
    });

    it('no crece donde pisa Angie: le taparía los pies', () => {
      for (const mata of matasDePasto(11, 70)) {
        const x = Number(/^M(-?[\d.]+)/.exec(mata.d)![1]);
        expect(Math.abs(x - ANCHO / 2), mata.d.slice(0, 20)).toBeGreaterThan(140);
      }
    });

    it('cada mata nace en el borde de la colina, no flotando en el cielo', () => {
      for (const mata of matasDePasto(11, 30)) {
        const [, x, y] = /^M(-?[\d.]+) (-?[\d.]+)/.exec(mata.d)!.map(Number);
        // El `M` es la base de la primera hoja, unas 8 unidades a la izquierda del centro de la mata.
        expect(y).toBeCloseTo(alturaDeColina(x + 8) + 6, -1);
      }
    });

    it('las flores quedan en la ladera, por debajo del borde', () => {
      for (const f of floresDeLadera(23, 40)) {
        expect(f.y).toBeGreaterThan(alturaDeColina(f.x));
      }
    });
  });

  it('los juncos de cada costado nacen en su borde', () => {
    for (const j of juncos(31, 9, -1)) expect(Number(/^M([\d.]+)/.exec(j.d)![1])).toBeLessThan(320);
    for (const j of juncos(47, 9, 1)) {
      expect(Number(/^M([\d.]+)/.exec(j.d)![1])).toBeGreaterThan(ANCHO - 320);
    }
  });

  it('las estrellas caen dentro de la pantalla', () => {
    for (const e of estrellas(59, 70)) {
      expect(e.x).toBeGreaterThanOrEqual(0);
      expect(e.x).toBeLessThanOrEqual(100);
      expect(e.y).toBeGreaterThanOrEqual(0);
      expect(e.y).toBeLessThanOrEqual(100);
    }
  });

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
        expect(Math.hypot(x1 - cabeza.x, y1 - cabeza.y)).toBeLessThanOrEqual(
          h.amplitud * 0.31 + 0.1,
        );
      });
    });
  });

  describe('la estela', () => {
    it('apunta hacia arriba (0°) cuando el cielo está justo encima', () => {
      const e = estela({ x: 100, y: 500 }, { x: 100, y: -50 });
      expect(e.angulo).toBe(0);
      expect(e.largo).toBe(550);
    });

    it('se inclina hacia el lado del punto donde convergen', () => {
      expect(estela({ x: 100, y: 500 }, { x: 400, y: 0 }).angulo).toBeGreaterThan(0);
      expect(estela({ x: 700, y: 500 }, { x: 400, y: 0 }).angulo).toBeLessThan(0);
    });
  });

  describe('en pantalla', () => {
    const hosts: HTMLElement[] = [];
    const cerrar: (() => void)[] = [];
    afterEach(() => {
      cerrar.splice(0).forEach((fn) => fn());
      hosts.splice(0).forEach((h) => h.remove());
    });

    function montar(): {
      host: HTMLElement;
      escena: HTMLElement;
    } {
      const host = document.createElement('div');
      host.innerHTML = `
        <div class="tusi__overlay ini" style="position:fixed;inset:0">
          <svg width="400" height="300"><rect data-material="cielo" width="400" height="150"/>
            <rect data-material="pasto" y="150" width="400" height="150"/></svg>
          <div class="ini__angie"><button class="ini__foco" data-role="entrar"></button></div>
          <div class="ini__luces"></div>
          <span class="ini__llamado"></span>
          <button class="ajuste"></button>
        </div>`;
      document.body.appendChild(host);
      hosts.push(host);
      return { host, escena: host.querySelector<HTMLElement>('.ini')! };
    }

    describe('se entra tocando en cualquier lugar', () => {
      function contarEntradas(escena: HTMLElement): () => number {
        let n = 0;
        escena.querySelector('[data-role="entrar"]')!.addEventListener('click', () => n++);
        return () => n;
      }
      /** El llamado terminó de entrar: recién ahí se puede entrar. */
      function llegaElLlamado(escena: HTMLElement): void {
        escena
          .querySelector('.ini__llamado')!
          .dispatchEvent(new AnimationEvent('animationend', { bubbles: true }));
      }
      function tocar(el: Element, desde: [number, number], hasta = desde): void {
        const op = { bubbles: true, button: 0 };
        el.dispatchEvent(
          new PointerEvent('pointerdown', { ...op, clientX: desde[0], clientY: desde[1] }),
        );
        el.dispatchEvent(new MouseEvent('click', { ...op, clientX: hasta[0], clientY: hasta[1] }));
      }

      it('un toque en el cielo o el pasto entra por la lamparita', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        expect(entradas()).toBe(1);
      });

      it('mientras el llamado va entrando, tocar no entra', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        (escena.querySelector('[data-role="entrar"]') as HTMLButtonElement).click();
        expect(entradas()).toBe(0);
        llegaElLlamado(escena);
        tocar(escena.querySelector('[data-material="cielo"]')!, [40, 40]);
        expect(entradas()).toBe(1);
      });

      it('arrastrar a Angie y soltarla en otro lado no entra', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('.ini__angie')!, [200, 200], [260, 120]);
        expect(entradas()).toBe(0);
      });

      it('los controles (sonido, pausa) hacen lo suyo y no entran', () => {
        const { host, escena } = montar();
        cerrar.push(initInicioAngie(host).dispose);
        const entradas = contarEntradas(escena);
        llegaElLlamado(escena);
        tocar(escena.querySelector('.ajuste')!, [10, 10]);
        expect(entradas()).toBe(0);
      });
    });

    it('sin la escena avisa en vez de dejar un Entrar que no hace nada', () => {
      expect(() => initInicioAngie(document.createElement('div'))).toThrowError(/\.tusi__overlay/);
    });

    it('tocar el pasto o el cielo le pega al mundo, y tocar fuera de ellos no', () => {
      const { host, escena } = montar();
      cerrar.push(initInicioAngie(host).dispose);
      const golpes: string[] = [];
      const oir = (e: Event): void => {
        golpes.push(
          String(
            (
              e as CustomEvent<{
                fuerza: number;
              }>
            ).detail.fuerza,
          ),
        );
      };
      window.addEventListener(IMPACTO, oir);
      const tocar = (el: Element): void => {
        el.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, button: 0, clientX: 50, clientY: 50 }),
        );
      };

      tocar(escena.querySelector('[data-material="pasto"]')!);
      tocar(escena.querySelector('[data-material="cielo"]')!);
      tocar(escena.querySelector('.ini__angie')!);
      window.removeEventListener(IMPACTO, oir);

      // El pasto pega más fuerte que el cielo; Angie responde sola a su propio toque.
      expect(golpes).toEqual(['0.5', '0.3']);
    });

    it('Angie ya está sentada en la piedra del centro, sin caminar hasta ella', () => {
      const { host, escena } = montar();
      const sentadas: (boolean | undefined)[] = [];
      cerrar.push(initInicioAngie(host, { sentarse: (deUna) => sentadas.push(deUna) }).dispose);

      expect(parseFloat(escena.querySelector<HTMLElement>('.ini__angie')!.style.translate)).toBe(0);
      expect(escena.classList).toContain('ini--sentada');
      // De una: si bajara a la piedra a la vista, se leería como que recién llega.
      expect(sentadas).toEqual([true]);
    });

    it('con movimiento reducido la salida termina enseguida, sin viaje', async () => {
      vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
      const { host, escena } = montar();
      const inicio = initInicioAngie(host);
      cerrar.push(inicio.dispose);

      await inicio.despedir();

      expect(escena.classList).toContain('ini--saliendo');
      expect(escena.classList).not.toContain('ini--noche');
      expect(escena.querySelector('.ini__luces')!.children.length).toBe(0);
    });

    it('mientras espera, mover el puntero no la saca del silencio: solo sus gestos y el toque', () => {
      expect(CARAS_DE_LA_ESPERA.mirarte).toBeUndefined();
      expect(CARAS_DE_LA_ESPERA.tocada).toBe('neutral');
    });

    it('primero la radio y el presentimiento, después el sol, la respuesta y la decisión, cada uno con su cara', async () => {
      const { host, escena } = montar();
      const dicho = document.createElement('p');
      dicho.className = 'ini__dicho';
      escena.appendChild(dicho);
      const caras: (Expresion | null)[] = [];
      const inicio = initInicioAngie(host, {
        sentarse: () => undefined,
        expresar: (cara) => caras.push(cara),
      });
      cerrar.push(inicio.dispose);
      const hasta = async (clase: string): Promise<void> => {
        for (let i = 0; i < 60 && !escena.classList.contains(clase); i++) {
          await new Promise((ok) => setTimeout(ok, 50));
        }
        expect(escena.classList, clase).toContain(clase);
      };
      const tocar = (): void => {
        escena.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      };
      /** Pasa el globo: si el toque lo completa a medio escribir, el siguiente lo pasa. */
      const pasar = async (): Promise<void> => {
        tocar();
        if (!escena.classList.contains('ini--escrito')) return;
        await new Promise((ok) => setTimeout(ok, RESPIRO_MS + 50));
        tocar();
      };

      void inicio.despedir();
      await hasta('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa');
      await hasta('ini--piensa');
      expect(escena.classList).toContain('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa-2');
      expect(dicho.textContent).toBe('Así que… Ellos ya están aquí…');
      // Sin toque no sigue: los globos los pasa quien mira, no un reloj.
      await new Promise((ok) => setTimeout(ok, 1400));
      expect(escena.classList).not.toContain('ini--oye');

      await pasar();
      await hasta('ini--oye');
      expect(escena.classList).not.toContain('ini--radio');
      expect(escena.classList).not.toContain('ini--piensa');
      expect(dicho.textContent).toBe(LO_QUE_DICE_EL_SOL);

      await new Promise((ok) => setTimeout(ok, 1200));
      await pasar();
      await hasta('ini--responde');
      expect(escena.classList).not.toContain('ini--oye');
      expect(dicho.textContent).toBe(LO_QUE_RESPONDE_ANGIE.replace('\n', ' '));
      // Entering stills her, the radio wakes her, and she remembers, holds back and accepts.
      expect(caras).toEqual(['silencio', 'neutral', 'nostalgia', 'no_intervenir', 'nostalgia']);

      // A medio escribir, el toque lo completa y no pasa: una ráfaga se llevaba dos globos juntos.
      await new Promise((ok) => setTimeout(ok, 1600));
      tocar();
      expect(escena.classList).toContain('ini--escrito');
      expect(escena.classList).toContain('ini--responde');
      tocar();
      expect(escena.classList).toContain('ini--responde');
      await new Promise((ok) => setTimeout(ok, RESPIRO_MS + 50));
      tocar();
      await hasta('ini--piensa-2');
      expect(escena.classList).not.toContain('ini--escrito');
      expect(escena.classList).toContain('ini--piensa');
      expect(escena.classList).not.toContain('ini--responde');
      expect(dicho.textContent).toBe('Así que… La hora ha llegado…');
      // Her answer leaves in silence, and the hour that came is said with nostalgia, not glad.
      expect(caras.slice(5)).toEqual(['silencio', 'nostalgia']);
      // Four balloons with their minimum reading times: longer than the default 5 s test timeout.
    }, 12000);

    it('cerrar a mitad de la salida no deja luces colgadas', async () => {
      const { host, escena } = montar();
      const inicio = initInicioAngie(host);

      const salida = inicio.despedir();
      inicio.dispose();
      await salida;

      expect(escena.querySelector('.ini__luces')!.children.length).toBe(0);
    });
  });
});
