import { GUION, anclajesDe, armarReloj } from './prologo-guion';
import {
  ANCHO,
  ANCHO_VERTICAL,
  CX,
  CY,
  FORMACION,
  OPERADORES,
  PIPES,
  RADIO,
  bala,
  bolas,
  IDA_MS,
  INTENTOS,
  REBOTE_MS,
  intento,
  planearIntentos,
  colaDe,
  tamanoDeBola,
  circulos,
  crecimiento,
  encuadreVertical,
  esquive,
  exploradora,
  formacionAfuera,
  fusionEn,
  letraConPiso,
  mascota,
  momentosDe,
  naveAdentro,
  opacidadDelRotulo,
  presagio,
  presagiosDe,
  proyectiles,
  saltoQuieto,
  sincronia,
  tristezaDelRegreso,
  zoom,
} from './prologo-escena';
import { emergentCircleCenter } from './tusi-math';

const reloj = armarReloj(GUION);
const T = anclajesDe(reloj);
const M = momentosDe(reloj);
const distancia = (
  a: {
    x: number;
    y: number;
  },
  b: {
    x: number;
    y: number;
  },
): number => Math.hypot(a.x - b.x, a.y - b.y);

/** Muestras cada 50 ms de un tramo, para afirmar sobre toda la curva y no sobre un punto. */
const muestras = (t0: number, t1: number, paso = 50): number[] =>
  Array.from({ length: Math.floor((t1 - t0) / paso) + 1 }, (_, i) => t0 + i * paso);

describe('prologo-escena', () => {
  describe('after the lore', () => {
    const P = presagiosDe(reloj);
    const en = (id: string) => reloj.find((l) => l.id === id)!;

    it('the anomaly first stirs during the wishes, ten seconds before the shaking starts', () => {
      expect(P[0]).toBeGreaterThan(en('casa-helado').t0);
      expect(P[0]).toBeLessThan(9000);
      expect(P[P.length - 1]).toBeLessThan(T.temblor - 4000);
    });

    it('the explorer sees the last throb before she tells them to hurry', () => {
      expect(presagio(en('casa-apuren').t0 - 400, P)).toBeGreaterThan(0.3);
    });

    it('each throb swells and fades, and never adds past 1', () => {
      expect(presagio(P[0] - 500, P)).toBe(0);
      expect(presagio(P[0], P)).toBe(1);
      expect(presagio(P[0] + 3500, P)).toBeLessThan(0.01);
      for (const t of muestras(0, T.temblor)) expect(presagio(t, P)).toBeLessThanOrEqual(1);
    });

    it("the crew opens as sad as the lore left them, and the captain's line lifts it, him first", () => {
      const volver = en('casa-volver');
      for (let i = 0; i < 4; i++) expect(tristezaDelRegreso(i, 0, volver)).toBe(1);
      const alivio = (i: number): number =>
        muestras(0, volver.t1 + 2000).find((t) => tristezaDelRegreso(i, t, volver) < 0.5)!;
      expect(alivio(0)).toBeGreaterThan(volver.t0);
      for (let i = 1; i < 4; i++) expect(alivio(i)).toBeGreaterThan(alivio(i - 1));
      for (let i = 0; i < 4; i++) expect(tristezaDelRegreso(i, volver.t1 + 1000, volver)).toBe(0);
    });
  });

  describe('afuera', () => {
    it('el arrastre arranca donde terminó el crucero: la formación no salta', () => {
      const antes = formacionAfuera(T.anomalia - 1, T);
      const despues = formacionAfuera(T.anomalia + 1, T);
      expect(distancia(antes, despues)).toBeLessThan(2);
    });

    it('al salto la formación ya entró en la luz: chica, apagada y en el centro', () => {
      const f = formacionAfuera(T.zoom, T);
      expect(f.s).toBeLessThan(0.15);
      expect(f.a).toBe(0);
      expect(distancia(f, { x: CX, y: CY })).toBeLessThan(5);
    });

    it('el temblor se siente antes de que alguien pregunte qué pasa', () => {
      const pregunta = reloj.find((l) => l.id === 'anom-que-pasa')!.t0;
      expect(formacionAfuera(pregunta, T).sacude).toBeGreaterThan(2);
    });

    it('a la exploradora la anomalía nunca la agarra', () => {
      for (const t of muestras(0, T.zoom)) {
        expect(distancia(exploradora(t, T, M), { x: CX, y: CY }), `t=${t}`).toBeGreaterThan(150);
      }
    });

    it('cuando dice "apúrense" vuelve a buscarlos y pasa cerca de ellos', () => {
      const medio = (M.vuelta.t0 + M.vuelta.t1) / 2;
      const ella = exploradora(medio, T, M);
      const lider = formacionAfuera(medio, T);
      const antes = exploradora(M.vuelta.t0 - 1, T, M);
      expect(distancia(ella, lider)).toBeLessThan(distancia(antes, lider));
      expect(
        distancia(exploradora(M.vuelta.t1 + 1, T, M), exploradora(M.vuelta.t1 - 1, T, M)),
        'al terminar la vuelta retoma su camino sin salto',
      ).toBeLessThan(4);
    });

    it('la anomalía crece hasta tapar la pantalla en el salto', () => {
      expect(crecimiento(0, T)).toBeLessThan(0.3);
      expect(crecimiento(T.zoom + 400, T)).toBeGreaterThan(4);
    });

    it('los operadores salen de su nave y se apagan sin tocar la anomalía', () => {
      for (const [tanda, desde] of [
        [OPERADORES, M.rxjs],
        [PIPES, M.pipes],
      ] as const) {
        const fin = desde + tanda[tanda.length - 1].d + 1400;
        for (const t of muestras(desde, fin, 40)) {
          for (const p of proyectiles(t, tanda, desde, T)) {
            expect(distancia(p, { x: CX, y: CY })).toBeGreaterThan(80);
            if (p.p > 0.98) expect(p.vida).toBeLessThan(0.06);
          }
        }
      }
    });

    it('nunca hay más de dos nombres de operador legibles a la vez', () => {
      const fin = M.rxjs + OPERADORES[OPERADORES.length - 1].d + 1400;
      for (const t of muestras(M.rxjs, fin, 40)) {
        const legibles = proyectiles(t, OPERADORES, M.rxjs, T).filter((p) => p.vida > 0.3);
        expect(legibles.length, `t=${t}`).toBeLessThanOrEqual(2);
      }
    });

    it('con la letra agrandada del celular, nunca hay dos nombres a la vez', () => {
      for (const [tanda, desde] of [
        [OPERADORES, M.rxjs],
        [PIPES, M.pipes],
      ] as const) {
        const fin = desde + tanda[tanda.length - 1].d + 1400;
        for (const t of muestras(desde, fin, 20)) {
          const visibles = proyectiles(t, tanda, desde, T).filter(
            (p) => opacidadDelRotulo(p, true) > 0.05,
          );
          expect(visibles.length, `t=${t}`).toBeLessThanOrEqual(1);
        }
      }
    });

    it('con la letra de escritorio, el nombre dura como siempre', () => {
      const p = proyectiles(M.rxjs + 700, OPERADORES, M.rxjs, T)[0];
      expect(opacidadDelRotulo(p, false)).toBe(Math.min(1, p.vida * 1.6));
    });
  });

  describe('adentro', () => {
    it('la bola del grito pasa por donde derivan las naves', () => {
      let mas = Infinity;
      for (const t of muestras(M.bala.t0, M.bala.t1, 10)) {
        const b = bala(t, M);
        const n = naveAdentro(0, t, T, M);
        if (b && n) mas = Math.min(mas, distancia(b, n));
      }
      expect(mas).toBeLessThan(150);
    });

    // Any line added before this one moves the clock, and with it where every particle is.
    const RELOJES = Array.from({ length: 60 }, (_, k) =>
      armarReloj(GUION.map((l, n) => (n === 0 ? { ...l, dur: 2000 + k * 173 } : l))),
    );

    it('Nave B has tried switchMap several times, one by one, before she says it fails', () => {
      expect(INTENTOS.length).toBeGreaterThanOrEqual(3);
      for (const r of RELOJES) {
        const m = momentosDe(r);
        const planes = planearIntentos(anclajesDe(r), m);
        // Once the ships have braked: during the dash the shot would leave from the wrong place.
        expect(planes[0].sale).toBeGreaterThan(m.frena + 400);
        planes.forEach((p, k) => {
          const siguiente = planes[k + 1]?.sale ?? m.noFunciona;
          expect(p.sale + IDA_MS + REBOTE_MS).toBeLessThanOrEqual(siguiente);
        });
      }
    });

    it('whatever the clock, each try hits a particle in sight and bounces off it', () => {
      RELOJES.forEach((r, n) => {
        const t = anclajesDe(r),
          m = momentosDe(r);
        planearIntentos(t, m).forEach((p, k) => {
          const cual = `clock ${n}, try ${k}`;
          const pega = p.sale + IDA_MS;
          const golpe = intento(p, pega)!;
          const cerca = Math.min(
            ...bolas(pega, RADIO * zoom(pega, t), 0, null).map((b) => distancia(b, golpe)),
          );
          expect(cerca, cual).toBeLessThan(1);
          expect(golpe.x - p.boca.x, cual).toBeGreaterThan(90);
          expect(golpe.y, cual).toBeGreaterThan(90);
          expect(golpe.y, cual).toBeLessThan(620);
          expect(intento(p, pega + 300)!.x, cual).toBeLessThan(golpe.x);
        });
      });
    });

    it('esquivar empuja lejos de la bola, no hacia ella', () => {
      const e = esquive({ x: 100, y: 100 }, [{ x: 140, y: 100 }]);
      expect(e.x).toBeLessThan(0);
      expect(Math.abs(e.y)).toBeLessThan(1e-9);
      expect(esquive({ x: 0, y: 0 }, [{ x: 900, y: 0 }]).x).toBe(0);
    });

    it('al choque los dos núcleos se encuentran en el centro', () => {
      const f = fusionEn(T.choque, T)!;
      expect(distancia(f.a, f.b)).toBeLessThan(1);
      expect(distancia(f.a, { x: CX, y: CY })).toBeLessThan(1);
    });

    it('la mascota nace en el choque, ni un cuadro antes, y de su tamaño: vuelve de la luz', () => {
      expect(mascota(T.choque - 1, T)).toBeNull();
      const m = mascota(T.choque, T)!;
      expect(distancia(m, { x: CX, y: CY })).toBeLessThan(1);
      expect(m.escala).toBe(1);
    });

    it('la nave que cruza al otro lado pasa por arriba de ella', () => {
      for (let t = T.choque; t < T.choque + 6000; t += 50) {
        const n = naveAdentro(2, t, T, M)!;
        const m = mascota(t, T)!;
        if (Math.abs(n.x - m.x) < 200) expect(m.y - n.y, `t=${t}`).toBeGreaterThan(170);
      }
    });

    it('después del choque rodean a la mascota mirándola', () => {
      const t = T.choque + 4000;
      const m = mascota(t, T)!;
      for (const i of FORMACION.keys()) {
        const n = naveAdentro(i, t, T, M)!;
        expect(Math.sign(m.x - n.x), `nave ${i}`).toBe(n.mira);
        expect(n.suelta).toBe(0);
      }
    });

    it('al final salen todas de cuadro', () => {
      for (const i of FORMACION.keys()) {
        const n = naveAdentro(i, T.orden + 3300, T, M)!;
        expect(n.a).toBe(0);
      }
    });
  });

  describe('el final', () => {
    it('the tail is the path just run: none when it stops, and never endless', () => {
      const quieta = colaDe({ x: 5, y: 5 }, { x: 5, y: 5 });
      expect(quieta.largo).toBe(0);
      const sube = colaDe({ x: 0, y: 0 }, { x: 0, y: -40 });
      expect(sube.largo).toBe(40);
      expect(sube.giro).toBe(-90);
      expect(colaDe({ x: 0, y: 0 }, { x: 5000, y: 0 }).largo).toBeLessThan(200);
    });

    it('each particle has its own size in the chaos and the order makes them equal', () => {
      const tamanos = (sync: number) =>
        new Set(Array.from({ length: 24 }, (_, k) => tamanoDeBola(k, sync)));
      expect(tamanos(0).size).toBeGreaterThan(6);
      expect([...tamanos(1)]).toEqual([1]);
    });

    it('sincronizadas, las bolas caen exactamente sobre el par de Tusi', () => {
      const t = T.orden + 5000;
      expect(sincronia(t, T)).toBe(1);
      const radio = RADIO * zoom(t, T);
      const ph = t * 0.0011;
      for (const b of bolas(t, radio, 1, null)) {
        const centro = emergentCircleCenter(radio, ph, CX, CY, b.signo);
        expect(distancia(b, centro)).toBeCloseTo(radio / 2, 6);
      }
    });

    it('los círculos aparecen recién después de la sincronía', () => {
      expect(circulos(T.orden + 2600, T)).toBe(0);
      expect(sincronia(T.orden + 2600, T)).toBeGreaterThan(0.5);
      expect(circulos(T.fin, T)).toBe(1);
    });

    it('la cámara se aleja hasta ver la figura entera', () => {
      expect(zoom(T.orden, T)).toBeGreaterThan(2);
      expect(zoom(T.fin, T)).toBeCloseTo(0.88, 5);
    });
  });

  describe('con movimiento reducido', () => {
    it('salta a la próxima parada que falta, en orden', () => {
      expect(saltoQuieto(0, [500, 900], 2000)).toBe(500);
      expect(saltoQuieto(500, [500, 900], 2000)).toBe(500);
      expect(saltoQuieto(600, [900], 2000)).toBe(900);
    });

    it('sin paradas pendientes va al final, y una pasada no vuelve', () => {
      expect(saltoQuieto(0, [], 2000)).toBe(2000);
      expect(saltoQuieto(950, [500, 900], 2000)).toBe(2000);
    });
  });

  describe('la cámara en vertical', () => {
    const adentro = (
      e: {
        x: number;
        ancho: number;
      },
      x: number,
    ): boolean => x >= e.x && x <= e.x + e.ancho;

    it('apaisada se ve la escena entera, como se compuso', () => {
      expect(encuadreVertical([{ x: 300, y: 400 }], 16 / 9)).toEqual({ x: 0, ancho: ANCHO });
      expect(encuadreVertical([], 1)).toEqual({ x: 0, ancho: ANCHO });
    });

    it('en vertical recorta lo que piden los personajes, con aire', () => {
      const e = encuadreVertical(
        [
          { x: 300, y: 400 },
          { x: 800, y: 450 },
        ],
        390 / 664,
      );
      expect(e.ancho).toBeLessThan(ANCHO);
      expect(adentro(e, 300 - 100)).toBe(true);
      expect(adentro(e, 800 + 100)).toBe(true);
    });

    it('nunca más angosta que una nave de costado ni afuera del cuadro', () => {
      const sola = encuadreVertical([{ x: 1580, y: 400 }], 0.5);
      expect(sola.ancho).toBe(ANCHO_VERTICAL);
      expect(sola.x + sola.ancho).toBe(ANCHO);
      const lejos = encuadreVertical(
        [
          { x: 0, y: 0 },
          { x: ANCHO, y: 0 },
        ],
        0.5,
      );
      expect(lejos).toEqual({ x: 0, ancho: ANCHO });
    });

    it('sin nadie en pantalla mira al centro', () => {
      const e = encuadreVertical([], 0.5);
      expect(e.x + e.ancho / 2).toBe(CX);
    });
  });

  describe('las letras de la escena', () => {
    it('en escritorio quedan como están: el piso no alcanza', () => {
      // 1440 px para 1600 unidades: 19 unidades ya son 17 px.
      expect(letraConPiso(19, 12, 0.9)).toBe(19);
    });

    it('en un celular vertical crecen hasta el piso en pantalla', () => {
      const k = 390 / 1600;
      const letra = letraConPiso(19, 12, k);
      expect(letra * k).toBeCloseTo(12, 5);
      expect(letra).toBeGreaterThan(19);
    });

    it('sin encuadre medido todavía, no inventa un tamaño', () => {
      expect(letraConPiso(19, 12, 0)).toBe(19);
    });
  });
});
