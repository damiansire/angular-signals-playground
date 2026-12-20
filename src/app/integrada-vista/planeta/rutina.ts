import { aperturaPara, zancada } from '../../components-draw/mascota-viva/caminar';

/**
 * Angie's day on her little planet, as pure logic: where she goes, what she does there and what time
 * it is. One lap around the planet is one day, so walking is what makes the sun move. The screen only
 * draws what this says (`planeta.component.ts`).
 */

/** Radius of the planet, in scene units (the screen is 820 units tall). */
export const RADIO = 640;
/** Side of Angie's drawing (1080 in its own units), in scene units. */
export const LADO_DE_ANGIE = 250;
const ESCALA = LADO_DE_ANGIE / 1080;
/** Scene units per second: a stroll, about two and a half steps each second. */
export const VELOCIDAD = 54;

/** Where each place is, in degrees walked from the door of her house. */
export const LUGARES = {
  casa: 0,
  huerto: 62,
  mesa: 124,
  arbol: 180,
  piedra: 238,
  mirador: 298,
} as const;
export type Lugar = keyof typeof LUGARES;

export const CULTIVOS = ['zanahoria', 'tomate', 'calabaza', 'frutilla', 'zanahoria'] as const;
export type Cultivo = (typeof CULTIVOS)[number];

/** 0 bare soil, 1 sprout, 2 plant, 3 ripe. */
export type Etapa = 0 | 1 | 2 | 3;

export interface Cantero {
  readonly cultivo: Cultivo;
  readonly etapa: Etapa;
}

/** Degrees between one plot and the next, and from where she stands to the plot she works on. */
export const ENTRE_CANTEROS = 8;
/** The spout of the can, in front of her: she stops before stepping on the plants. */
export const ALCANCE = 13;

/** Where a plot is, in degrees walked. */
export function gradosDelCantero(i: number): number {
  return LUGARES.huerto + (i - (CULTIVOS.length - 1) / 2) * ENTRE_CANTEROS;
}

/** The garden the first morning: something ripe, something growing and something to plant. */
export const HUERTO_INICIAL: readonly Cantero[] = CULTIVOS.map((cultivo, i) => ({
  cultivo,
  etapa: ([3, 2, 0, 3, 1] as const)[i],
}));

export type Accion =
  'salir' | 'cosechar' | 'plantar' | 'regar' | 'comer' | 'siesta' | 'escuchar' | 'mirar' | 'dormir';

/** Seconds each thing takes. */
export const DURA: Readonly<Record<Accion, number>> = {
  salir: 4.2,
  cosechar: 2.4,
  plantar: 3,
  regar: 2.8,
  comer: 11,
  siesta: 10,
  escuchar: 16,
  mirar: 10,
  dormir: 9,
};

export interface Paso {
  readonly accion: Accion;
  /** Degrees walked where it happens. */
  readonly grados: number;
  /** The time of day when it starts and when it ends. Past 24 it is the next morning. */
  readonly desde: number;
  readonly hasta: number;
  readonly cantero?: number;
}

/** What is there to do today, in the order she meets it. */
export function planDelDia(huerto: readonly Cantero[]): readonly Paso[] {
  const trabajos = huerto.flatMap(({ etapa }, cantero): Omit<Paso, 'desde' | 'hasta'>[] => {
    const aca = { grados: gradosDelCantero(cantero) - ALCANCE, cantero };
    // What she picks leaves its plot bare, and she plants it again before moving on.
    if (etapa === 3)
      return [
        { accion: 'cosechar', ...aca },
        { accion: 'plantar', ...aca },
      ];
    return [{ accion: etapa === 0 ? 'plantar' : 'regar', ...aca }];
  });
  const [manana, mediodia] = [8.5, 11];
  const porTrabajo = (mediodia - manana) / trabajos.length;
  return [
    { accion: 'salir', grados: LUGARES.casa, desde: 6.4, hasta: 7.2 },
    ...trabajos.map((t, i) => ({
      ...t,
      desde: manana + i * porTrabajo,
      hasta: manana + (i + 1) * porTrabajo,
    })),
    { accion: 'comer', grados: LUGARES.mesa, desde: 12, hasta: 13 },
    { accion: 'siesta', grados: LUGARES.arbol, desde: 14.5, hasta: 16 },
    { accion: 'escuchar', grados: LUGARES.piedra, desde: 17.4, hasta: 19 },
    { accion: 'mirar', grados: LUGARES.mirador, desde: 20.8, hasta: 21.8 },
    { accion: 'dormir', grados: 360, desde: 23, hasta: 30.4 },
  ];
}

export function trabajar(
  huerto: readonly Cantero[],
  cantero: number,
  etapa: Etapa,
): readonly Cantero[] {
  return huerto.map((c, i) => (i === cantero ? { ...c, etapa } : c));
}

/** Overnight everything planted grows one stage. */
export function amanecer(huerto: readonly Cantero[]): readonly Cantero[] {
  return huerto.map((c) =>
    c.etapa === 0 || c.etapa === 3 ? c : { ...c, etapa: (c.etapa + 1) as Etapa },
  );
}

// ─── Walking ─────────────────────────────────────────────────────────────────────────────────────

export interface Caminata {
  /** Where the feet are in the step, for `caminar`: starts and ends with the legs together. */
  readonly fase: number;
  /** How far the legs open, so the last step lands exactly where she stops. */
  readonly apertura: number;
}

const PASO = zancada() * ESCALA;

/** The step she is in after `recorrido` of the `total` units of this walk. */
export function caminataA(recorrido: number, total: number): Caminata {
  const pasos = Math.max(1, Math.round(total / PASO));
  return {
    fase: 0.5 + (recorrido / total) * pasos,
    apertura: aperturaPara(total / pasos / ESCALA),
  };
}

/** She does not start or stop at full speed. */
function velocidadA(recorrido: number, total: number): number {
  const arranca = 0.35 + recorrido / 30;
  const frena = 0.35 + (total - recorrido) / 30;
  return VELOCIDAD * Math.min(1, arranca, frena);
}

const UNIDADES_POR_GRADO = (RADIO * Math.PI) / 180;

export interface Momento {
  /** Degrees walked today, 0 to 360: how far the planet has turned under her. */
  readonly grados: number;
  /** 0 to 24. */
  readonly hora: number;
  /** The step, while she walks. `null` while she does something. */
  readonly caminata: Caminata | null;
  /** What she is doing or on her way to. */
  readonly paso: Paso;
  /** Seconds since she started doing it. 0 while she walks. */
  readonly hace: number;
}

export interface Rutina {
  avanzar(dt: number): Momento;
  readonly dia: number;
}

/**
 * The clock of her days. `huerto` is read again every morning: what she did yesterday decides what
 * there is to do today.
 */
export function crearRutina(huerto: () => readonly Cantero[], empiezaEn?: Accion): Rutina {
  let plan = planDelDia(huerto());
  let i = Math.max(
    0,
    plan.findIndex((p) => p.accion === empiezaEn),
  );
  let recorrido = 0;
  let hace = 0;
  let dia = 1;
  // Opened in the middle of the day she is already there: the walk before it did not happen.
  let llego = true;

  const anterior = (): { grados: number; hasta: number } => plan[i - 1] ?? plan[0];

  return {
    get dia() {
      return dia;
    },
    avanzar(dt) {
      const paso = plan[i];
      const total = (paso.grados - anterior().grados) * UNIDADES_POR_GRADO;
      if (!llego && total > 0.01) {
        recorrido = Math.min(total, recorrido + velocidadA(recorrido, total) * dt);
        if (recorrido < total) {
          const k = recorrido / total;
          return {
            grados: anterior().grados + (paso.grados - anterior().grados) * k,
            hora: anterior().hasta + (paso.desde - anterior().hasta) * k,
            caminata: caminataA(recorrido, total),
            paso,
            hace: 0,
          };
        }
      } else {
        hace += dt;
      }
      llego = true;
      const dura = DURA[paso.accion];
      const k = Math.min(1, hace / dura);
      const momento: Momento = {
        grados: paso.grados % 360,
        hora: (paso.desde + (paso.hasta - paso.desde) * k) % 24,
        caminata: null,
        paso,
        hace: Math.min(hace, dura),
      };
      if (hace >= dura) {
        hace = 0;
        recorrido = 0;
        llego = false;
        i++;
        if (i === plan.length) {
          i = 0;
          dia++;
          llego = true;
          plan = planDelDia(huerto());
        }
      }
      return momento;
    },
  };
}

// ─── The sky ─────────────────────────────────────────────────────────────────────────────────────

export interface Cielo {
  /** Opacity of each sky over the one of the day, which is always behind. */
  readonly alba: number;
  readonly tarde: number;
  readonly noche: number;
  /** Degrees from the top of the sky: negative rising on the left, positive setting on the right. */
  readonly sol: number;
  readonly luna: number;
}

function rampa(x: number, desde: number, hasta: number): number {
  const k = Math.min(1, Math.max(0, (x - desde) / (hasta - desde)));
  return k * k * (3 - 2 * k);
}

/** She walks to the left, so the sun she leaves behind sets on the right. */
export function cieloA(hora: number): Cielo {
  const grados = (h: number): number => ((((h % 24) + 36) % 24) - 12) * 13.5;
  return {
    alba: hora < 12 ? 1 - rampa(hora, 6.4, 9) : 0,
    tarde: rampa(hora, 15.5, 18.4),
    noche: hora < 12 ? 1 - rampa(hora, 4.8, 6.6) : rampa(hora, 18.8, 20.8),
    sol: grados(hora - 12.5),
    luna: grados(hora - 0.5),
  };
}
