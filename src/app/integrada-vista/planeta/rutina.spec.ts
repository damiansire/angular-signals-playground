import {
  ALCANCE,
  ALCANCE_DE_LA_MANO,
  BANQUITO,
  DESDE_LA_ELECCION,
  DURA,
  HUERTO_INICIAL,
  LADO_DE_ANGIE,
  RADIO,
  VELOCIDAD,
  amanecer,
  caminataA,
  cieloA,
  crearRutina,
  gradosDelCantero,
  planDelDia,
  trabajar,
  type Accion,
  type Cantero,
  type Momento,
} from './rutina';
import { zancada } from '../../components-draw/mascota-viva/caminar';

const CUADRO = 1 / 60;

/** Runs whole days, working the garden like the screen does. */
function vivir(dias: number): { momentos: Momento[]; huertos: (readonly Cantero[])[] } {
  let huerto = HUERTO_INICIAL;
  const rutina = crearRutina(() => huerto);
  const momentos: Momento[] = [];
  const huertos = [huerto];
  let previo: Momento | null = null;
  while (rutina.dia <= dias) {
    const m = rutina.avanzar(CUADRO);
    if (!m.caminata && m.paso !== previo?.paso) {
      const { accion, cantero } = m.paso;
      if (accion === 'cosechar') huerto = trabajar(huerto, cantero!, 0);
      if (accion === 'plantar') huerto = trabajar(huerto, cantero!, 1);
      if (accion === 'dormir') huertos.push((huerto = amanecer(huerto)));
    }
    previo = m.caminata ? null : m;
    momentos.push(m);
  }
  return { momentos, huertos };
}

describe('la rutina de Angie en su planeta', () => {
  /** The only two things she goes back for: the rose, and one more sunset. */
  const VUELVE: readonly Accion[] = ['destapar', 'atardecer'];

  it('si llega ya en camino, camina desde ahí hasta su rosa y el día sigue como siempre', () => {
    const rutina = crearRutina(() => HUERTO_INICIAL, 'destapar', DESDE_LA_ELECCION);
    const primero = rutina.avanzar(0);
    expect(primero.grados).toBeCloseTo(DESDE_LA_ELECCION.grados - 360);
    expect(primero.hora).toBeCloseTo(DESDE_LA_ELECCION.hora);
    expect(primero.caminata).not.toBeNull();
    // To the left, as the day goes.
    expect(primero.rumbo).toBe(-1);
    let m = primero;
    while (m.caminata) m = rutina.avanzar(CUADRO);
    expect(m.paso.accion).toBe('destapar');
    while (m.paso.accion === 'destapar') m = rutina.avanzar(CUADRO);
    expect(m.paso.accion).toBe('deshollinar');
  });

  it('el plan va hacia adelante, menos para la rosa y para repetir el atardecer', () => {
    const plan = planDelDia(HUERTO_INICIAL);
    for (let i = 1; i < plan.length; i++) {
      if (VUELVE.includes(plan[i].accion)) {
        expect(plan[i].grados).toBeLessThan(plan[i - 1].grados);
      } else {
        expect(plan[i].grados).toBeGreaterThanOrEqual(plan[i - 1].grados);
      }
      if (plan[i].accion !== 'atardecer') {
        expect(plan[i].desde).toBeGreaterThanOrEqual(plan[i - 1].hasta);
      }
    }
    expect(plan[0].accion).toBe('salir');
    expect(plan.at(-1)).toMatchObject({ accion: 'dormir', grados: 360 });
  });

  it('con unos pasos hacia atrás el sol vuelve a subir y lo ve ponerse tres veces', () => {
    const { momentos } = vivir(1);
    const puestas = momentos.filter((m) => ['escuchar', 'atardecer'].includes(m.paso.accion));
    const bajo = cieloA(19.4).sol;
    const seEstaPoniendo = (m: Momento): boolean => cieloA(m.hora).sol > bajo - 0.5;
    const puestasVistas = puestas.filter(
      (m, i) => i > 0 && seEstaPoniendo(m) && !seEstaPoniendo(puestas[i - 1]),
    );
    expect(puestasVistas).toHaveLength(3);

    const vuelve = puestas.filter((m) => m.paso.accion === 'atardecer' && m.caminata);
    expect(vuelve.every((m) => m.rumbo === 1)).toBe(true);
    // A few steps: the whole way back is a moment, not a walk.
    expect(vuelve.length * CUADRO).toBeLessThan(5);
    expect(Math.min(...vuelve.map((m) => cieloA(m.hora).sol))).toBeLessThan(bajo - 14);
    expect(puestas.at(-1)!.grados).toBeCloseTo(BANQUITO - 5);
  });

  it('la rosa es lo primero que visita a la mañana y lo último antes de dormir', () => {
    const acciones = planDelDia(HUERTO_INICIAL).map((p) => p.accion);
    expect(acciones.slice(0, 2)).toEqual(['salir', 'destapar']);
    expect(acciones.slice(-2)).toEqual(['arropar', 'dormir']);
  });

  it('cosecha lo maduro y lo vuelve a plantar, planta lo vacío y riega lo que crece', () => {
    const de = (cantero: number): string[] =>
      planDelDia(HUERTO_INICIAL)
        .filter((p) => p.cantero === cantero)
        .map((p) => p.accion);
    expect(de(0)).toEqual(['cosechar', 'plantar']);
    expect(de(1)).toEqual(['regar']);
    expect(de(2)).toEqual(['plantar']);
  });

  it('para antes de pisar la planta que trabaja', () => {
    for (const p of planDelDia(HUERTO_INICIAL)) {
      if (p.cantero !== undefined)
        // The can reaches far; the hand, which picks and sows, a little less.
        expect(gradosDelCantero(p.cantero) - p.grados).toBeCloseTo(
          p.accion === 'regar' ? ALCANCE : ALCANCE_DE_LA_MANO,
        );
    }
  });

  it('todos los días hay algo maduro para cosechar: siempre tiene qué comer', () => {
    const { huertos } = vivir(6);
    expect(huertos).toHaveLength(7);
    for (const h of huertos) expect(h.some((c) => c.etapa === 3)).toBe(true);
  });

  it('el planeta gira sin saltos, también al pasar de un día al otro', () => {
    const { momentos } = vivir(2);
    const tope = ((VELOCIDAD * CUADRO) / RADIO) * (180 / Math.PI) + 0.01;
    for (let i = 1; i < momentos.length; i++) {
      const d = (momentos[i].grados - momentos[i - 1].grados + 360) % 360;
      expect(Math.min(d, 360 - d)).toBeLessThan(tope);
    }
  });

  it('la hora corre sin saltos y solo vuelve atrás para repetir el atardecer', () => {
    const { momentos } = vivir(2);
    for (let i = 1; i < momentos.length; i++) {
      const d = (momentos[i].hora - momentos[i - 1].hora + 24) % 24;
      const repite = momentos[i].paso.accion === 'atardecer' && momentos[i].hace === 0;
      expect(repite ? Math.min(d, 24 - d) : d).toBeLessThan(0.2);
    }
  });

  it('empieza y termina de caminar con las piernas juntas, y el pie no patina', () => {
    for (const total of [40, 173, 690]) {
      const fin = caminataA(total, total);
      expect(caminataA(0, total).fase).toBe(0.5);
      expect(fin.fase % 1).toBeCloseTo(0.5);
      const pasos = fin.fase - 0.5;
      const barre = (zancada(fin.apertura) * LADO_DE_ANGIE) / 1080;
      expect(barre * pasos).toBeCloseTo(total, 0);
    }
  });

  it('se puede abrir en cualquier momento del día, ya en el lugar', () => {
    const m = crearRutina(() => HUERTO_INICIAL, 'escuchar').avanzar(CUADRO);
    expect(m.caminata).toBeNull();
    expect(m.paso.accion).toBe('escuchar');
    expect(m.hace).toBeLessThan(DURA.escuchar);
  });

  it('el cielo: de noche duerme, de día hay sol y el atardecer la encuentra en la piedra', () => {
    expect(cieloA(23.5).noche).toBe(1);
    expect(cieloA(3).noche).toBe(1);
    expect(cieloA(12.5)).toMatchObject({ alba: 0, tarde: 0, noche: 0, sol: 0 });
    const piedra = planDelDia(HUERTO_INICIAL).find((p) => p.accion === 'escuchar')!;
    expect(cieloA(piedra.hasta).tarde).toBe(1);
    // The night is just starting when she gets up to see it once more.
    expect(cieloA(piedra.hasta).noche).toBeLessThan(0.25);
    // Low on the right, still above the horizon.
    expect(cieloA(piedra.hasta).sol).toBeGreaterThan(70);
    expect(cieloA(piedra.hasta).sol).toBeLessThan(95);
  });

  it('el cielo no salta a medianoche', () => {
    const [antes, despues] = [cieloA(23.999), cieloA(0)];
    expect(despues.noche).toBeCloseTo(antes.noche, 2);
    expect(despues.alba * (1 - despues.noche)).toBeCloseTo(antes.alba * (1 - antes.noche), 2);
    expect(despues.luna).toBeCloseTo(antes.luna, 0);
  });

  describe('cuando llueve', () => {
    const MUCHO = 25;
    /** Opens the day at `desde`, runs `antes` seconds, rains `lluvia` seconds and goes on. */
    function conLluvia(desde: Accion, antes: number, lluvia = MUCHO, despues = 70): Momento[] {
      const rutina = crearRutina(() => HUERTO_INICIAL, desde);
      const cuadros = Math.round((antes + lluvia + despues) / CUADRO);
      return Array.from({ length: cuadros }, (_, n) => {
        const s = n * CUADRO;
        return rutina.avanzar(CUADRO, s >= antes && s < antes + lluvia);
      });
    }
    const acciones = (ms: readonly Momento[]): string[] =>
      ms.map((m) => m.paso.accion).filter((a, n, todas) => a !== todas[n - 1]);
    const corre = (ms: readonly Momento[]): Momento[] =>
      ms.filter((m) => m.paso.accion === 'refugiarse' && m.caminata);
    const AFUERA = [
      'destapar',
      'deshollinar',
      'desayunar',
      'cosechar',
      'comer',
      'siesta',
      'escuchar',
      'atardecer',
      'mirar',
      'arropar',
    ] as const;

    it.each(AFUERA)(
      'en medio de %s corre a la ventana y después vuelve a lo que hacía',
      (accion) => {
        const ms = conLluvia(accion, 1);
        expect(acciones(ms).slice(0, 5)).toEqual([
          accion,
          'sorpresa',
          'refugiarse',
          'escampar',
          accion,
        ]);
        const enLaVentana = ms.filter((m) => m.paso.accion === 'refugiarse' && !m.caminata);
        expect(enLaVentana.every((m) => Math.abs(m.grados) === 0)).toBe(true);
        // She goes and comes back by the short way.
        expect(corre(ms).length * CUADRO).toBeLessThan(12);
        const vuelve = ms.filter((m) => m.caminata && m.paso.accion === accion);
        expect(vuelve.length * CUADRO).toBeLessThan(45);
      },
    );

    it.each(AFUERA)('con nieve, en medio de %s pasa por la cafetera antes de entrar', (accion) => {
      const rutina = crearRutina(() => HUERTO_INICIAL, accion);
      const ms = Array.from({ length: Math.round(60 / CUADRO) }, (_, n) =>
        rutina.avanzar(CUADRO, n * CUADRO >= 1, n * CUADRO >= 1),
      );
      expect(acciones(ms).slice(0, 4)).toEqual([accion, 'sorpresa', 'cafetera', 'refugiarse']);
      const enLaCafetera = ms.find((m) => m.paso.accion === 'cafetera' && !m.caminata);
      expect(enLaCafetera).toBeDefined();
      // She is at the window at last, and stays there while it snows.
      expect(ms.at(-1)!.paso.accion).toBe('refugiarse');
    });

    it('para volver sobre sus pasos camina hacia el otro lado', () => {
      expect(corre(conLluvia('comer', 1))[0].rumbo).toBe(1);
      expect(corre(conLluvia('mirar', 1))[0].rumbo).toBe(-1);
    });

    it('el día espera: la hora no se mueve mientras llueve y el planeta nunca salta', () => {
      for (const accion of AFUERA) {
        const ms = conLluvia(accion, 1);
        const lluvia = ms.filter((m) =>
          ['sorpresa', 'refugiarse', 'escampar'].includes(m.paso.accion),
        );
        for (const m of lluvia) expect(m.hora).toBeCloseTo(lluvia[0].hora);
        for (let i = 1; i < ms.length; i++) {
          const d = (ms[i].grados - ms[i - 1].grados + 360) % 360;
          expect(Math.min(d, 360 - d)).toBeLessThan(0.4);
          const h = (ms[i].hora - ms[i - 1].hora + 24) % 24;
          expect(Math.min(h, 24 - h)).toBeLessThan(0.2);
        }
      }
    });

    it('si ya dormía, va a la ventana sin salir y vuelve a la cama a la hora que era', () => {
      const ms = conLluvia('dormir', 8, 10, 0.5);
      expect(acciones(ms)).toEqual(['dormir', 'refugiarse', 'dormir']);
      expect(ms.every((m) => m.caminata === null)).toBe(true);
      expect(ms.at(-1)!.hora).toBeGreaterThan(5);
    });

    it('un chaparrón que para antes de que llegue igual la deja entrar y salir', () => {
      expect(acciones(conLluvia('comer', 1, 0.5)).slice(0, 5)).toEqual([
        'comer',
        'sorpresa',
        'refugiarse',
        'escampar',
        'comer',
      ]);
    });

    it('si vuelve a llover cuando todavía no salió, se queda adentro', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'comer');
      const ms: Momento[] = [];
      const correr = (segundos: number, llueve: boolean): void => {
        for (let s = 0; s < segundos; s += CUADRO) ms.push(rutina.avanzar(CUADRO, llueve));
      };
      correr(1, false);
      correr(MUCHO, true);
      correr(0.5, false);
      correr(5, true);
      expect(acciones(ms)).toEqual(['comer', 'sorpresa', 'refugiarse', 'escampar', 'refugiarse']);
    });
  });
});
