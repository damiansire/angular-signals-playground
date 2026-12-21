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
/** Running home from the rain. */
export const CORRIENDO = 190;

/** Where each place is, in degrees walked from the door of her house. */
export const LUGARES = {
  casa: 0,
  volcanes: 30,
  huerto: 62,
  mesa: 124,
  arbol: 180,
  // Far enough from the tree for the sun to set beside it.
  piedra: 248,
  mirador: 298,
  rosa: 336,
} as const;
export type Lugar = keyof typeof LUGARES;

/** Her three volcanoes: the one she sweeps, the one that heats her coffee and the one asleep. */
export const VOLCANES = [23, LUGARES.volcanes, 37] as const;
/** She takes the pot with her hand, not with the spout of a can: she stands at the foot of the volcano. */
export const AL_PIE_DE_LA_CAFETERA = 6;
/** Her stool waits a few steps before the stone, on the side where the sun sets. */
export const BANQUITO = LUGARES.piedra - 10;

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
/** The spout of the can, in front of her: she stops before stepping on what she works on. */
export const ALCANCE = 13;
/** Her hand is shorter than the can: to pick or to sow she stands closer, so that she touches the plant. */
export const ALCANCE_DE_LA_MANO = 8;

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
  | 'salir'
  | 'destapar'
  | 'deshollinar'
  | 'desayunar'
  | 'cosechar'
  | 'plantar'
  | 'regar'
  | 'comer'
  | 'siesta'
  | 'escuchar'
  // She walks a few steps back, the sun comes up again and she watches it set once more.
  | 'atardecer'
  | 'mirar'
  | 'arropar'
  | 'dormir'
  // Only when it rains: the first drop, going in to the window, and coming out when it stops.
  | 'sorpresa'
  // The snow brings the coffee: she runs for the pot before going in.
  | 'cafetera'
  // The sun is back: the pot goes back on its volcano.
  | 'devolver'
  | 'refugiarse'
  | 'escampar';

/** Seconds each thing takes. */
export const DURA: Readonly<Record<Accion, number>> = {
  salir: 4.2,
  destapar: 3.6,
  deshollinar: 4,
  desayunar: 9.4,
  cosechar: 2.4,
  plantar: 3,
  regar: 2.8,
  comer: 11,
  siesta: 10,
  escuchar: 16,
  atardecer: 8,
  mirar: 10,
  arropar: 4.6,
  dormir: 9,
  sorpresa: 1.3,
  cafetera: 1.6,
  devolver: 1.4,
  // She gets to the window; then she stays there for as long as it rains.
  refugiarse: 3.4,
  escampar: 3.6,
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
    const alAlcanceDeLaMano = { grados: gradosDelCantero(cantero) - ALCANCE_DE_LA_MANO, cantero };
    // What she picks leaves its plot bare, and she plants it again before moving on.
    if (etapa === 3)
      return [
        { accion: 'cosechar', ...alAlcanceDeLaMano },
        { accion: 'plantar', ...alAlcanceDeLaMano },
      ];
    return [
      etapa === 0 ? { accion: 'plantar', ...alAlcanceDeLaMano } : { accion: 'regar', ...aca },
    ];
  });
  const [manana, mediodia] = [8.5, 11];
  const porTrabajo = (mediodia - manana) / trabajos.length;
  return [
    { accion: 'salir', grados: LUGARES.casa, desde: 6.4, hasta: 7.2 },
    // The rose first: it is on the other side of the door, so she goes back a little for it.
    { accion: 'destapar', grados: LUGARES.rosa + ALCANCE - 360, desde: 7.3, hasta: 7.5 },
    { accion: 'deshollinar', grados: VOLCANES[0] - ALCANCE, desde: 7.7, hasta: 7.9 },
    { accion: 'desayunar', grados: VOLCANES[1] - AL_PIE_DE_LA_CAFETERA, desde: 8, hasta: 8.4 },
    ...trabajos.map((t, i) => ({
      ...t,
      desde: manana + i * porTrabajo,
      hasta: manana + (i + 1) * porTrabajo,
    })),
    { accion: 'comer', grados: LUGARES.mesa, desde: 12, hasta: 13 },
    { accion: 'siesta', grados: LUGARES.arbol, desde: 14.5, hasta: 16 },
    { accion: 'escuchar', grados: LUGARES.piedra, desde: 17.4, hasta: 19.4 },
    ...[BANQUITO, BANQUITO - 5].map((grados): Paso => ({
      accion: 'atardecer',
      grados,
      desde: 18.2,
      hasta: 19.4,
    })),
    { accion: 'mirar', grados: LUGARES.mirador, desde: 20.8, hasta: 21.8 },
    { accion: 'arropar', grados: LUGARES.rosa - ALCANCE, desde: 22.2, hasta: 22.7 },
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
/** Running, her legs open wider. */
const ZANCADA_CORRIENDO = zancada(27) * ESCALA;

/** The step she is in after `recorrido` of the `total` units of this walk. */
export function caminataA(recorrido: number, total: number, corre = false): Caminata {
  const pasos = Math.max(1, Math.round(total / (corre ? ZANCADA_CORRIENDO : PASO)));
  return {
    fase: 0.5 + (recorrido / total) * pasos,
    apertura: aperturaPara(total / pasos / ESCALA),
  };
}

/** She does not start or stop at full speed. */
function velocidadA(recorrido: number, total: number, corre: boolean): number {
  const arranca = 0.35 + recorrido / 30;
  const frena = 0.35 + (total - recorrido) / 30;
  return (corre ? CORRIENDO : VELOCIDAD) * Math.min(1, arranca, frena);
}

const UNIDADES_POR_GRADO = (RADIO * Math.PI) / 180;

export interface Momento {
  /** Degrees walked today, 0 to 360: how far the planet has turned under her. */
  readonly grados: number;
  /** 0 to 24. */
  readonly hora: number;
  /** The step, while she walks. `null` while she does something. */
  readonly caminata: Caminata | null;
  /** -1 walks to the left, as the day goes; 1 goes back the way she came. */
  readonly rumbo: 1 | -1;
  /** What she is doing or on her way to. */
  readonly paso: Paso;
  /** Seconds since she started doing it. 0 while she walks. */
  readonly hace: number;
}

export interface Rutina {
  /**
   * `llueve` sends her home by the shortest way, and the day waits until it stops. With `nieva` she
   * stops for the coffee on the way.
   */
  avanzar(dt: number, llueve?: boolean, nieva?: boolean): Momento;
  readonly dia: number;
}

/** One thing to do and the way to it. */
interface Tramo {
  readonly paso: Paso;
  /** Degrees where she sets off, and the time it is then. */
  readonly sale: number;
  readonly desde: number;
}

/** Seconds into coming out after the rain when she is at the door. */
export const SALE_A_LOS = 0.9;

/** Seconds into going to bed when she is already inside with the light off. */
const YA_ADENTRO = 3.7;

/** Where she stands and what time it is when she arrives already on her way. */
export interface DeDondeViene {
  readonly grados: number;
  readonly hora: number;
}

/**
 * Where she is while she waits for whoever plays to choose (`aviso-auriculares/`): between the lookout
 * and her rose, with her house ahead. From there she goes to see the rose, and the day starts.
 */
export const DESDE_LA_ELECCION: DeDondeViene = { grados: 323, hora: 6.9 };

/**
 * The clock of her days. `huerto` is read again every morning: what she did yesterday decides what
 * there is to do today.
 */
export function crearRutina(
  huerto: () => readonly Cantero[],
  empiezaEn?: Accion,
  viene?: DeDondeViene,
): Rutina {
  let plan = planDelDia(huerto());
  let i = Math.max(
    0,
    plan.findIndex((p) => p.accion === empiezaEn),
  );
  let dia = 1;
  let recorrido = 0;
  let hace = 0;
  // Opened in the middle of the day she is already there: the walk before it did not happen.
  let grados = viene ? viene.grados - (plan[i].grados < 0 ? 360 : 0) : plan[i].grados;
  let hora = viene?.hora ?? plan[i].desde;
  let tramo: Tramo = { paso: plan[i], sale: grados, desde: hora };
  /** How far into the night the rain found her, to go back to it. */
  let dormia = YA_ADENTRO;
  /** It is snowing: she goes for the coffee on her way in. */
  let conCafe = false;
  /** She has the pot in her hands, and has to put it back. */
  let llevaCafe = false;

  const ir = (paso: Paso): void => {
    tramo = { paso, sale: grados, desde: hora };
    recorrido = 0;
    hace = 0;
  };
  /** Something the rain makes her do takes no time of the day: the day is waiting. */
  const porLaLluvia = (accion: Accion, aDonde: number): void =>
    ir({ accion, grados: aDonde, desde: hora, hasta: hora });

  const llover = (): void => {
    const enLaCama = tramo.paso.accion === 'dormir' && hace > 0;
    dormia = enLaCama ? Math.max(YA_ADENTRO, hace) : YA_ADENTRO;
    // In bed, or not out yet, she only gets to the window.
    const saliendo = tramo.paso.accion === 'escampar' && hace < SALE_A_LOS;
    const enCasa = enLaCama || saliendo || plan[i].accion === 'salir';
    porLaLluvia(enCasa ? 'refugiarse' : 'sorpresa', grados);
  };

  const seguir = (): void => {
    const { accion } = tramo.paso;
    if (accion === 'sorpresa' && conCafe && !llevaCafe) {
      // The pot sits on her volcano; the other way round is shorter from the far side of the planet.
      porLaLluvia(
        'cafetera',
        grados > 210
          ? VOLCANES[1] - AL_PIE_DE_LA_CAFETERA + 360
          : VOLCANES[1] - AL_PIE_DE_LA_CAFETERA,
      );
    } else if (accion === 'sorpresa' || accion === 'cafetera') {
      if (accion === 'cafetera') llevaCafe = true;
      porLaLluvia('refugiarse', grados <= 180 ? 0 : 360);
    } else if (accion === 'refugiarse' && plan[i].accion === 'dormir') {
      // At night there is nothing to go out for: from the window, to bed.
      hora = plan[i].desde;
      ir(plan[i]);
      hace = dormia;
    } else if (accion === 'refugiarse') {
      porLaLluvia('escampar', grados);
    } else if (accion === 'escampar' && llevaCafe) {
      // Out in the sun she does not take up her day before the pot is back on its volcano.
      llevaCafe = false;
      porLaLluvia('devolver', VOLCANES[1] - AL_PIE_DE_LA_CAFETERA);
    } else if (accion === 'escampar' || accion === 'devolver') {
      if (plan[i].accion === 'salir') i++;
      // The other way round is shorter to what is past the middle of the planet.
      if (accion === 'escampar') grados = plan[i].grados > 180 ? 360 : 0;
      else if (plan[i].grados > 180) grados += 360;
      ir(plan[i]);
    } else {
      i = (i + 1) % plan.length;
      if (i === 0) {
        dia++;
        plan = planDelDia(huerto());
        grados = plan[0].grados;
        hora = plan[0].desde;
      }
      ir(plan[i]);
    }
  };

  const momento = (caminata: Caminata | null): Momento => ({
    // The rose is a little before the door: there the day's degrees are below 0.
    grados: grados % 360,
    hora: hora % 24,
    caminata,
    rumbo: tramo.paso.grados < tramo.sale ? 1 : -1,
    paso: tramo.paso,
    hace,
  });

  return {
    get dia() {
      return dia;
    },
    avanzar(dt, llueve = false, nieva = false) {
      conCafe = nieva;
      const { accion } = tramo.paso;
      const avisada = accion === 'sorpresa' || accion === 'cafetera' || accion === 'refugiarse';
      if (llueve && !avisada) llover();

      const { paso, sale, desde } = tramo;
      const total = Math.abs(paso.grados - sale) * UNIDADES_POR_GRADO;
      const alAbrigo = paso.accion === 'refugiarse';
      const corre = alAbrigo || paso.accion === 'cafetera';
      if (recorrido < total) {
        recorrido = Math.min(total, recorrido + velocidadA(recorrido, total, corre) * dt);
        const k = recorrido / total;
        grados = sale + (paso.grados - sale) * k;
        hora = desde + (paso.desde - desde) * k;
        if (recorrido < total) return momento(caminataA(recorrido, total, corre));
      } else {
        hace += dt;
      }
      grados = paso.grados;
      const dura = DURA[paso.accion];
      hace = Math.min(hace, dura);
      hora = paso.desde + (paso.hasta - paso.desde) * (hace / dura);
      const ahora = momento(null);
      // By the window she stays for as long as it rains.
      if (hace >= dura && !(alAbrigo && llueve)) seguir();
      return ahora;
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
