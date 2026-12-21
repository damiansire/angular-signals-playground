import {
  ALCANCE,
  ALCANCE_DE_LA_MANO,
  AL_CHARCO,
  BANQUITO,
  DESDE_LA_ELECCION,
  DURA,
  EN_COLA,
  HUERTO_INICIAL,
  LADO_DE_ANGIE,
  MUNECO,
  RADIO,
  SALTO_DE_LUZ,
  VUELVE_A_MIRAR_S,
  VELOCIDAD,
  amanecer,
  caminataA,
  cieloA,
  crearRutina,
  gradosDelCantero,
  planDelDia,
  trabajar,
  type Accion,
  type Antojo,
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

  describe('lo que le piden', () => {
    const acciones = (ms: readonly Momento[]): string[] =>
      ms.map((m) => m.paso.accion).filter((a, n, todas) => a !== todas[n - 1]);
    /**
     * Opens the day at `desde`, asks her for `cual` after `pide` seconds and runs `segundos`. With
     * `nieva` it snows from `nieva` seconds on.
     */
    function pedir(
      desde: Accion,
      cual: Antojo,
      { pide = 1, segundos = 60, nieva = Infinity } = {},
    ): Momento[] {
      const rutina = crearRutina(() => HUERTO_INICIAL, desde);
      return Array.from({ length: Math.round(segundos / CUADRO) }, (_, n) => {
        if (Math.abs(n * CUADRO - pide) < CUADRO / 2) rutina.antojar(cual);
        const cae = n * CUADRO >= nieva;
        return rutina.avanzar(CUADRO, cae, cae);
      });
    }
    const sinSaltos = (ms: readonly Momento[]): void => {
      for (let i = 1; i < ms.length; i++) {
        const d = (ms[i].grados - ms[i - 1].grados + 360) % 360;
        expect(Math.min(d, 360 - d)).toBeLessThan(0.4);
      }
    };

    it('deja algo tranquilo a medias, lo hace y vuelve a lo que hacía', () => {
      const ms = pedir('escuchar', 'bailar');
      expect(acciones(ms).slice(0, 3)).toEqual(['escuchar', 'bailar', 'escuchar']);
      const baila = ms.filter((m) => m.paso.accion === 'bailar');
      expect(baila.length * CUADRO).toBeCloseTo(DURA.bailar, 0);
      // The day waits for it.
      for (const m of baila) expect(m.hora).toBeCloseTo(baila[0].hora);
      sinSaltos(ms);
    });

    it('lo que no se deja a medias lo termina antes', () => {
      const ms = pedir('regar', 'bailar', { pide: 0.5 });
      const [regar, despues] = acciones(ms);
      expect(regar).toBe('regar');
      expect(despues).toBe('bailar');
      const baila = ms.findIndex((m) => m.paso.accion === 'bailar');
      expect(baila * CUADRO).toBeCloseTo(DURA.regar, 1);
    });

    it('da la vuelta entera al planeta corriendo y vuelve a su día donde lo dejó', () => {
      const ms = pedir('siesta', 'vuelta');
      const vuelta = ms.filter((m) => m.paso.accion === 'vuelta');
      const corriendo = vuelta.filter((m) => m.caminata);
      expect(corriendo.length * CUADRO).toBeLessThan(30);
      // All the way round, to the left as the day goes.
      expect(corriendo.every((m) => m.rumbo === -1)).toBe(true);
      const recorrido = corriendo
        .slice(1)
        .reduce((suma, m, n) => suma + (((m.grados - corriendo[n].grados + 540) % 360) - 180), 0);
      expect(recorrido).toBeGreaterThan(350);
      const llega = vuelta.at(-1)!;
      expect(((llega.grados - 180 + 540) % 360) - 180).toBeCloseTo(0, 0);
      expect(acciones(ms).slice(0, 3)).toEqual(['siesta', 'vuelta', 'siesta']);
      sinSaltos(ms);
    });

    it('para patinar va a su casa por los patines y da la vuelta entera al planeta', () => {
      const ms = pedir('mirar', 'patinar', { segundos: 90 });
      expect(acciones(ms).slice(0, 4)).toEqual(['mirar', 'calzarse', 'patinar', 'mirar']);
      const calza = ms.find((m) => m.paso.accion === 'calzarse' && !m.caminata)!;
      expect(Math.round(calza.grados) % 360).toBe(0);
      const desliza = ms.filter((m) => m.paso.accion === 'patinar' && m.caminata);
      const recorrido = desliza
        .slice(1)
        .reduce((suma, m, n) => suma + (((m.grados - desliza[n].grados + 540) % 360) - 180), 0);
      expect(recorrido).toBeGreaterThan(350);
      expect(desliza.length * CUADRO).toBeLessThan(35);
      sinSaltos(ms);
    });

    it('caminando, deja el camino enseguida; con su banquito a cuestas, no', () => {
      const ms = pedir('comer', 'cafe', { pide: DURA.comer + 1 });
      const [, haciaLaSiesta, cafe] = acciones(ms);
      expect(haciaLaSiesta).toBe('siesta');
      expect(cafe).toBe('cafecito');
      // From the first sunset to the second she carries her stool: it waits until she sits down.
      const banquito = pedir('atardecer', 'bailar', { pide: DURA.atardecer + 1 });
      const segundo = banquito.findIndex((m, n) => n > 0 && m.paso !== banquito[n - 1].paso);
      expect(banquito[segundo].paso.grados).toBeCloseTo(BANQUITO - 5);
      expect(acciones(banquito).slice(0, 3)).toEqual(['atardecer', 'bailar', 'atardecer']);
    });

    it('desde la ventana se abriga, sale a la nieve y vuelve a la ventana', () => {
      const ms = pedir('comer', 'muneco', { pide: 25, nieva: 1, segundos: 70 });
      expect(acciones(ms)).toEqual([
        'comer',
        'sorpresa',
        'cafetera',
        'refugiarse',
        'abrigarse',
        'muneco',
        'refugiarse',
      ]);
      const hace = ms.find((m) => m.paso.accion === 'muneco' && !m.caminata)!;
      expect(hace.grados).toBeCloseTo(MUNECO - ALCANCE_DE_LA_MANO, 0);
      sinSaltos(ms);
    });

    it('si la nieve la despertó, sale igual y vuelve a la ventana', () => {
      const ms = pedir('dormir', 'cafe', { nieva: 8, pide: 9, segundos: 40 });
      expect(acciones(ms)).toEqual(['dormir', 'refugiarse', 'abrigarse', 'cafecito', 'refugiarse']);
    });

    it('la lluvia corta lo que le pidieron', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'siesta');
      const ms: Momento[] = [];
      rutina.antojar('vuelta');
      rutina.antojar('bailar');
      for (let s = 0; s < 3; s += CUADRO) ms.push(rutina.avanzar(CUADRO));
      expect(rutina.antojo).toBe('vuelta');
      expect(rutina.cola).toEqual(['bailar']);
      for (let s = 0; s < 20; s += CUADRO) ms.push(rutina.avanzar(CUADRO, true));
      expect(rutina.antojo).toBeNull();
      expect(rutina.cola).toEqual([]);
      expect(acciones(ms)).toEqual(['vuelta', 'sorpresa', 'refugiarse']);
    });

    it('hace en fila todo lo que le pidieron, sin volver a la ventana entre una cosa y otra', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'comer');
      const ms: Momento[] = [];
      for (let s = 0; s < 110; s += CUADRO) {
        if (Math.abs(s - 25) < CUADRO / 2) rutina.antojar('muneco');
        if (Math.abs(s - 26) < CUADRO / 2) {
          rutina.antojar('vuelta');
          rutina.antojar('bailar');
          rutina.antojar('patinar');
          // The snowman is under way: the first waiting is the lap.
          rutina.quitar(0);
        }
        ms.push(rutina.avanzar(CUADRO, s >= 1, s >= 1));
      }
      expect(acciones(ms)).toEqual([
        'comer',
        'sorpresa',
        'cafetera',
        'refugiarse',
        'abrigarse',
        'muneco',
        'bailar',
        'calzarse',
        'patinar',
        'refugiarse',
      ]);
      expect(rutina.cola).toEqual([]);
      sinSaltos(ms);
    });

    it('la fila tiene un largo', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'regar');
      for (let n = 0; n < EN_COLA + 3; n++) rutina.antojar('bailar');
      expect(rutina.cola.length).toBe(EN_COLA);
    });

    it('bajo la lluvia sale con su paraguas: pasea alrededor del planeta y salta en un charco', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'comer');
      const ms: Momento[] = [];
      for (let s = 0; s < 140; s += CUADRO) {
        if (Math.abs(s - 20) < CUADRO / 2) {
          rutina.antojar('charco');
          rutina.antojar('pasear');
        }
        // Rain, not snow: it does not send her back in.
        ms.push(rutina.avanzar(CUADRO, s >= 1, false));
      }
      expect(acciones(ms)).toEqual([
        'comer',
        'sorpresa',
        'refugiarse',
        'abrigarse',
        'charco',
        'pasear',
        'refugiarse',
      ]);
      const salta = ms.find((m) => m.paso.accion === 'charco' && !m.caminata)!;
      expect(salta.grados).toBeCloseTo(AL_CHARCO, 0);
      // A stroll, not a run: the whole lap, the way the day goes.
      const paseo = ms.filter((m) => m.paso.accion === 'pasear' && m.caminata);
      expect(paseo.length * CUADRO).toBeGreaterThan(60);
      expect(paseo.every((m) => m.rumbo === -1)).toBe(true);
      sinSaltos(ms);
    });

    it('se vuelve luz, sube al cielo y baja un poco más allá, cada vez para otro lado', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'siesta');
      const ms: Momento[] = [];
      rutina.antojar('ascender');
      rutina.antojar('ascender');
      for (let s = 0; s < 20; s += CUADRO) ms.push(rutina.avanzar(CUADRO));
      expect(acciones(ms)).toEqual(['ascender', 'descender', 'ascender', 'descender', 'siesta']);
      const bajadas = ms.filter(
        (m, n) => m.paso.accion === 'descender' && !m.caminata && ms[n - 1].caminata,
      );
      expect(bajadas.map((m) => Math.round(m.grados))).toEqual([180 - SALTO_DE_LUZ, 180]);
      for (const m of ms.filter((m) => m.paso.accion !== 'siesta'))
        expect(m.hora).toBeCloseTo(ms[0].hora);
      sinSaltos(ms);
    });

    it('al volver a la ventana se queda dos sorbos antes de salir por lo siguiente', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'comer');
      const ms: Momento[] = [];
      let pidioOtro = false;
      for (let s = 0; s < 90; s += CUADRO) {
        if (Math.abs(s - 25) < CUADRO / 2) rutina.antojar('cafe');
        const m = rutina.avanzar(CUADRO, s >= 1, s >= 1);
        // Back at her window after the first coffee, she is asked for a second one.
        if (!pidioOtro && s > 26 && m.paso.accion === 'refugiarse' && !m.caminata) {
          rutina.antojar('cafe');
          pidioOtro = true;
        }
        ms.push(m);
      }
      expect(acciones(ms).slice(3)).toEqual([
        'refugiarse',
        'abrigarse',
        'cafecito',
        'refugiarse',
        'abrigarse',
        'cafecito',
        'refugiarse',
      ]);
      const vuelve = ms.findIndex(
        (m, n) => n > 0 && m.paso.accion === 'refugiarse' && ms[n - 1].paso.accion === 'cafecito',
      );
      const sale = ms.findIndex((m, n) => n > vuelve && m.paso.accion === 'abrigarse');
      expect((sale - vuelve) * CUADRO).toBeGreaterThan(VUELVE_A_MIRAR_S + DURA.refugiarse - 0.1);
    });

    it('se puede cancelar lo que está haciendo: sigue con lo próximo o vuelve', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'siesta');
      const ms: Momento[] = [];
      rutina.antojar('vuelta');
      rutina.antojar('bailar');
      for (let s = 0; s < 3; s += CUADRO) ms.push(rutina.avanzar(CUADRO));
      rutina.cancelar();
      expect(rutina.antojo).toBe('bailar');
      for (let s = 0; s < 1; s += CUADRO) ms.push(rutina.avanzar(CUADRO));
      rutina.cancelar();
      expect(rutina.antojo).toBeNull();
      for (let s = 0; s < 20; s += CUADRO) ms.push(rutina.avanzar(CUADRO));
      expect(acciones(ms)).toEqual(['vuelta', 'bailar', 'siesta']);
      sinSaltos(ms);
    });

    it('cancelado mientras se abriga, vuelve a la ventana sin salir', () => {
      const rutina = crearRutina(() => HUERTO_INICIAL, 'comer');
      const ms: Momento[] = [];
      for (let s = 0; s < 40; s += CUADRO) {
        if (Math.abs(s - 25) < CUADRO / 2) rutina.antojar('muneco');
        const m = rutina.avanzar(CUADRO, s >= 1, s >= 1);
        if (m.paso.accion === 'abrigarse' && m.hace > 1) rutina.cancelar();
        ms.push(m);
      }
      expect(acciones(ms).slice(3)).toEqual(['refugiarse', 'abrigarse', 'refugiarse']);
      expect(
        ms.filter(
          (m) =>
            m.paso.accion !== 'comer' &&
            m.caminata &&
            m.paso.accion === 'refugiarse' &&
            m.hora > 99,
        ),
      ).toEqual([]);
      expect(ms.at(-1)!.caminata).toBeNull();
    });
  });
});
