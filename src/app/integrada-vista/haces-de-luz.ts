/**
 * Angie as light: how her body dissolves into three braided ribbons and what shape each thing has at
 * each instant. Pure, and everything hangs from one clock: the hill plays it forward when she leaves
 * and the prologue plays it backward when she is born (`nacimiento-de-angie.ts`). `angie-en-luz.ts`
 * draws it.
 */
export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** Pseudoazar con semilla (mulberry32): mismo número, misma escena. */
export function azar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function n(valor: number): string {
  return valor.toFixed(1);
}

/** Angie's lights on the hill. The prologue's fusion takes the first two: what collides is them. */
export const COLORES_DE_LUZ = ['#ff5fa8', '#ffc65c', '#ffffff', '#ff8ac9'];
/** The three ribbons she turns into: magenta, gold and her pink. */
export const COLORES_DE_HAZ = [COLORES_DE_LUZ[0], COLORES_DE_LUZ[1], COLORES_DE_LUZ[3]];

/**
 * How long her body takes to turn into light, from closing her eyes until only the ribbons are left
 * and they set off. Their trip to the sun comes after, on the same clock.
 */
export const DISOLUCION_MS = 1400;

/**
 * From the ribbons setting off until the sun has swallowed their tails. Shooting straight up in
 * 0.2 s they were gone before anyone saw where: the trip across the sky is what gets watched.
 */
export const VIAJE_AL_SOL_MS = 2200;

/**
 * Where each phase starts, as a fraction of `DISOLUCION_MS`: she closes her eyes and floats up, the
 * gem resonates, the body dissolves while three ribbons of light are born from her center, only the
 * ribbons are left, they travel across the sky to the sun, and the sun takes them in. The trip runs
 * past 1, on the same clock, until `FIN_DE_LA_DISOLUCION`.
 */
export const FASES_DE_LA_DISOLUCION = {
  inicio: 0,
  resonancia: 0.15,
  disolucion: 0.35,
  haces: 0.6,
  viaje: 0.8,
  llegada: 0.8 + (0.8 * VIAJE_AL_SOL_MS) / DISOLUCION_MS,
} as const;

/** When the sun has swallowed the ribbons' tails, in the same units as the phases. */
export const FIN_DE_LA_DISOLUCION = FASES_DE_LA_DISOLUCION.viaje + VIAJE_AL_SOL_MS / DISOLUCION_MS;

export type FaseDeLaDisolucion = keyof typeof FASES_DE_LA_DISOLUCION;

export function faseDeLaDisolucion(t: number): FaseDeLaDisolucion {
  let fase: FaseDeLaDisolucion = 'inicio';
  for (const [nombre, desde] of Object.entries(FASES_DE_LA_DISOLUCION)) {
    if (t >= desde) fase = nombre as FaseDeLaDisolucion;
  }
  return fase;
}

/** `cubic-bezier(x1, y1, x2, y2)` as CSS reads it: progress for a moment of time, both 0 to 1. */
export function curvaBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const eje = (a: number, b: number, s: number): number =>
    3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  return (t) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let bajo = 0;
    let alto = 1;
    for (let i = 0; i < 30; i++) {
      const s = (bajo + alto) / 2;
      if (eje(x1, x2, s) < t) bajo = s;
      else alto = s;
    }
    return eje(y1, y2, (bajo + alto) / 2);
  };
}

/**
 * The trip to the sun: they leave as slowly as they were rising, cross the sky fast and still carry
 * some speed into the sun, which takes them as they come.
 */
const HACIA_EL_SOL = curvaBezier(0.5, 0, 0.6, 0.9);

export const tramo = (v: number, a: number, b: number): number =>
  Math.min(1, Math.max(0, (v - a) / (b - a)));
const frena = (v: number): number => 1 - (1 - v) ** 3;
export const suave = (v: number): number => 0.5 - 0.5 * Math.cos(Math.PI * v);
export const mezcla = (a: number, b: number, v: number): number => a + (b - a) * v;

/** Her body in one moment of the dissolution, `t` from 0 to 1. */
export interface CuerpoQueSeDisuelve {
  /** How far up she floats, in px. */
  readonly levita: number;
  /** How much of the gem has turned to pale crystal, 0 to 1. */
  readonly cristal: number;
  /** The glow behind her and the sparkles around, 0 to 1. */
  readonly resplandor: number;
  /** Opacity of the thin rays around her: soft, and gone before she dissolves. */
  readonly rayos: number;
  /** How lit the gem's inner edges are, 0 to 1. */
  readonly aristas: number;
  /** Opacity of arms and legs. */
  readonly extremidades: number;
  /** Opacity of the gem, crystal included. */
  readonly gema: number;
  /** Opacity of her face: it goes last, still smiling. */
  readonly cara: number;
  /** Vertical stretch of the body as it goes. */
  readonly estira: number;
  /** How far the wisps of light have grown from her edges, 0 to 1. */
  readonly mechones: number;
  /** How far the wisps have let go of her and risen, 0 to 1. */
  readonly sueltan: number;
  /** Opacity of the wisps. */
  readonly mechonesVisibles: number;
  /** How far the lamp's light has gone into her center, 0 to 1: the ribbons take it. */
  readonly lampara: number;
}

export function cuerpoQueSeDisuelve(t: number): CuerpoQueSeDisuelve {
  const F = FASES_DE_LA_DISOLUCION;
  const resuena = suave(tramo(t, F.resonancia, F.resonancia + 0.15));
  return {
    levita: 6 * frena(tramo(t, F.inicio, F.resonancia)),
    cristal: resuena,
    resplandor:
      suave(tramo(t, F.resonancia, F.resonancia + 0.17)) * (1 - suave(tramo(t, 0.5, 0.72))),
    rayos: 0.22 * resuena * (1 - suave(tramo(t, F.disolucion, F.disolucion + 0.1))),
    aristas: resuena * (1 - tramo(t, F.disolucion + 0.03, F.disolucion + 0.17)),
    // Resonating, arms and legs stay and only soften; they go early in the dissolution, before the
    // gem: hands and feet floating on their own were what this replaced.
    extremidades:
      1 - 0.15 * resuena - 0.85 * suave(tramo(t, F.disolucion + 0.01, F.disolucion + 0.13)),
    gema: 1 - suave(tramo(t, F.disolucion + 0.02, F.disolucion + 0.2)),
    cara: 1 - suave(tramo(t, 0.5, F.haces + 0.02)),
    estira: 1 + 0.15 * frena(tramo(t, F.disolucion + 0.05, F.haces)),
    mechones: frena(tramo(t, F.disolucion - 0.02, F.disolucion + 0.2)),
    sueltan: suave(tramo(t, 0.5, 0.72)),
    mechonesVisibles:
      suave(tramo(t, F.disolucion - 0.02, F.disolucion + 0.05)) *
      (1 - suave(tramo(t, F.haces, 0.74))),
    lampara: suave(tramo(t, F.disolucion, F.disolucion + 0.18)),
  };
}

/**
 * A wisp of light growing from the gem's edge as she dissolves, like a flame: wide at its root,
 * curling upwards and thin at its tip. In the drawing's own units.
 */
export interface Mechon {
  readonly raiz: Punto;
  /** Where its root faces, away from the gem's center (unit length). */
  readonly afuera: Punto;
  readonly largo: number;
  readonly ancho: number;
  readonly fase: number;
  /** How much it sweeps to one side as it rises, in radians: the S of a flowing strand. */
  readonly barre: number;
  /** In front of her or behind: wisps on both sides wrap her. */
  readonly delante: boolean;
  /** 0, 1 or 2: pink, peach or magenta. */
  readonly tono: number;
  /** How late in the growth it starts, 0 to ~0.4: not all of them at once. */
  readonly retraso: number;
}

/** Where along `contorno` (closed) `f` of its length falls, 0 to 1. */
function puntoDelContorno(contorno: readonly Punto[], f: number): Punto {
  const lados = contorno.map((p, i) => {
    const q = contorno[(i + 1) % contorno.length];
    return { p, q, largo: Math.hypot(q.x - p.x, q.y - p.y) };
  });
  let falta = (((f % 1) + 1) % 1) * lados.reduce((suma, l) => suma + l.largo, 0);
  for (const { p, q, largo } of lados) {
    if (falta <= largo) {
      const v = largo ? falta / largo : 0;
      return { x: p.x + (q.x - p.x) * v, y: p.y + (q.y - p.y) * v };
    }
    falta -= largo;
  }
  return contorno[0];
}

/** The wisps all around the gem's outline, the same every time (seeded). */
export function mechonesDe(
  contorno: readonly Punto[],
  centro: Punto,
  cantidad = 16,
  semilla = 7,
): Mechon[] {
  const r = azar(semilla);
  return Array.from({ length: cantidad }, (_, k) => {
    const raiz = puntoDelContorno(contorno, (k + 0.3 + r() * 0.4) / cantidad);
    const dx = raiz.x - centro.x;
    const dy = raiz.y - centro.y;
    const d = Math.hypot(dx, dy) || 1;
    const afuera = { x: dx / d, y: dy / d };
    return {
      raiz,
      afuera,
      largo: 300 + r() * 220,
      ancho: 46 + r() * 30,
      fase: r() * Math.PI * 2,
      barre: (k % 2 ? 1 : -1) * (0.3 + r() * 0.3),
      // The ones at the sides go in front; below and above they curl up behind her.
      delante: Math.abs(afuera.x) > 0.35 && k % 2 === 0,
      tono: k % 3,
      retraso: r() * 0.4,
    };
  });
}

/** A path through `puntos` that bends softly at each one instead of turning a corner. */
function caminoSuave(puntos: readonly Punto[]): string {
  let d = `M${n(puntos[0].x)} ${n(puntos[0].y)}`;
  for (let i = 1; i < puntos.length - 1; i++) {
    const p = puntos[i];
    const q = puntos[i + 1];
    d += `Q${n(p.x)} ${n(p.y)} ${n((p.x + q.x) / 2)} ${n((p.y + q.y) / 2)}`;
  }
  const ultimo = puntos[puntos.length - 1];
  return `${d}L${n(ultimo.x)} ${n(ultimo.y)}`;
}

/**
 * One wisp as a closed `path`: `crece` from 0 to 1 is how far it has grown, `sueltan` how far it has
 * let go and risen, `tiempo` (s) makes it flow. Empty before its turn to grow.
 */
export function caminoDeMechon(m: Mechon, crece: number, sueltan: number, tiempo: number): string {
  const g = frena(tramo(crece, m.retraso, 1));
  if (g <= 0) return '';
  const pasos = 16;
  const largo = m.largo * g;
  // Letting go, its root rises and drifts a little toward her middle: they go up together.
  let x = m.raiz.x - m.afuera.x * 60 * sueltan;
  let y = m.raiz.y - 260 * sueltan;
  const eje: Punto[] = [{ x, y }];
  const normales: Punto[] = [];
  for (let i = 1; i <= pasos; i++) {
    const s = i / pasos;
    // Out from the edge first, then up, like a flame.
    const sube = Math.min(1, 0.25 + s * 1.2);
    const ax = m.afuera.x * (1 - sube);
    const ay = m.afuera.y * (1 - sube) - sube;
    // An S: it leans to one side and then to the other as it rises, and the S flows with time. A
    // single lean made hooks that read as horns.
    const giro = m.barre * Math.sin(Math.PI * 2 * s + tiempo * 2);
    let dx = ax * Math.cos(giro) - ay * Math.sin(giro);
    let dy = ax * Math.sin(giro) + ay * Math.cos(giro);
    const d = Math.hypot(dx, dy) || 1;
    dx /= d;
    dy /= d;
    const ondea = Math.sin(m.fase + tiempo * 5 + s * 4.5) * m.ancho * 1.2 * s;
    x += dx * (largo / pasos);
    y += dy * (largo / pasos);
    eje.push({ x: x - dy * ondea * 0.3, y: y + dx * ondea * 0.3 });
    normales.push({ x: -dy, y: dx });
  }
  normales.unshift(normales[0]);
  const ancho = (s: number): number =>
    // Thin where it leaves her, widest a quarter of the way up, a thread at its tip: a rounded root
    // read as a drop stuck to her edge.
    m.ancho * (0.55 + 0.45 * g) * (1 - s) ** 1.1 * Math.min(1, 0.12 + s * 3.5);
  const izquierda = eje.map((p, i) => ({
    x: p.x + normales[i].x * ancho(i / pasos) * 0.5,
    y: p.y + normales[i].y * ancho(i / pasos) * 0.5,
  }));
  const derecha = eje.map((p, i) => ({
    x: p.x - normales[i].x * ancho(i / pasos) * 0.5,
    y: p.y - normales[i].y * ancho(i / pasos) * 0.5,
  }));
  return `${caminoSuave([...izquierda, ...derecha.reverse()])}Z`;
}

/**
 * The three ribbons in one moment: they share the envelope, and each one has its own turn on the
 * spiral. Lengths in px along their way, from her center to the sun.
 */
export interface HacesDeLuz {
  /** From her center to where the ribbons start. */
  readonly base: number;
  readonly largo: number;
  /** How far they swing to each side. */
  readonly amplitud: number;
  /** Stroke width of the ribbon's body. */
  readonly grosor: number;
  /** The spiral's turn, in radians: it keeps turning as they rise. */
  readonly giro: number;
  /** How many turns of the braid fit along them: stretched across the sky, they keep braiding. */
  readonly vueltas: number;
  readonly opacidad: number;
}

/**
 * `alcance` is Angie's width; `recorrido`, how far along their way the sun is. Born at her center,
 * they grow in the dissolution, rise slowly together, cross the sky to the sun still braided and go
 * into it head first, tail last.
 */
export function hacesDeLuz(t: number, alcance: number, recorrido: number): HacesDeLuz {
  const F = FASES_DE_LA_DISOLUCION;
  // Born from the wisps once they have grown, and only them by the time the body is gone.
  const nace = frena(tramo(t, 0.5, F.haces + 0.04));
  const sube = suave(tramo(t, F.haces, F.viaje));
  // Before setting off the tail catches up: they gather into a tight bundle, the wind-up of the
  // trip. As long as they were, they hung over the sky and did not read as going anywhere.
  const juntan = suave(tramo(t, F.viaje, F.viaje + 0.35));
  const viaja = HACIA_EL_SOL(tramo(t, F.viaje + 0.15, F.llegada));
  const entra = suave(tramo(t, F.llegada - 0.1, FIN_DE_LA_DISOLUCION));
  // A sun closer than where they braid: they still go on, never back.
  const meta = Math.max(recorrido, alcance * 1.6);
  const largoJuntos = alcance * (0.9 + 0.25 * sube);
  const cabezaJuntos = alcance * 0.35 * sube + largoJuntos;
  const cabeza = mezcla(cabezaJuntos, meta, viaja);
  // They stretch with the speed and gather again into the sun. Never more than 1/π of the trip:
  // past that the tail would go back while the head goes on.
  const estira = 0.25 * (meta - cabezaJuntos) * Math.sin(Math.PI * viaja);
  const largoNacidos = mezcla(largoJuntos, alcance * 0.55, juntan) + estira;
  const largo = largoNacidos * nace;
  const queda = largo * (1 - entra);
  return {
    // The tail sits where it will be once they are fully born, and they grow up from it: at her
    // center until they start to rise. Pinned to her center until born, it caught up with the rise
    // in a single frame, and the whole braid jolted.
    base: cabeza - largoNacidos + (largo - queda),
    largo: queda,
    amplitud: alcance * 0.2 * (1 - 0.25 * juntan - 0.35 * viaja),
    grosor: alcance * 0.045 * (1 - 0.55 * viaja),
    // The braid turns faster once they set off.
    giro: Math.PI * (2.8 * t + 2.5 * Math.max(0, t - F.viaje)),
    vueltas: 1.1 * Math.max(1, largo / (alcance * 1.15)),
    opacidad: Math.min(1, nace * 2) * (1 - tramo(entra, 0.85, 1)),
  };
}

/** Where along the ribbons' way: the point and which way is to their side (unit length). */
export interface PuntoDelEje extends Punto {
  readonly nx: number;
  readonly ny: number;
}

/** The line the ribbons braid around, measured in px from her center. */
export interface EjeDeLuz {
  readonly largo: number;
  en(d: number): PuntoDelEje;
}

/** Straight up from `desde`: where there is no sun to go to. */
export function ejeRecto(desde: Punto, largo: number): EjeDeLuz {
  return {
    largo,
    en: (d) => ({ x: desde.x, y: desde.y - Math.min(Math.max(d, 0), largo), nx: 1, ny: 0 }),
  };
}

/**
 * From her center to the sun: straight up first, where they braid, then high across the sky and
 * down into the sun from above, like a comet. Straight at the sun the trip was too short to be
 * seen, and it crossed no clouds or stars. `techo` is the line it bends towards: it peaks a little
 * below it.
 */
export function ejeHaciaElSol(desde: Punto, sol: Punto, techo: number): EjeDeLuz {
  const dx = sol.x - desde.x;
  const p1 = { x: desde.x, y: Math.min(techo, desde.y) };
  const p2 = { x: sol.x - dx * 0.2, y: Math.min(techo, sol.y) };
  const pasos = 120;
  const puntos: Punto[] = [];
  for (let i = 0; i <= pasos; i++) {
    const s = i / pasos;
    const a = (1 - s) ** 3;
    const b = 3 * s * (1 - s) ** 2;
    const c = 3 * s * s * (1 - s);
    const e = s ** 3;
    puntos.push({
      x: a * desde.x + b * p1.x + c * p2.x + e * sol.x,
      y: a * desde.y + b * p1.y + c * p2.y + e * sol.y,
    });
  }
  // Measured along the curve: a bezier's own parameter runs faster on its straight stretches.
  const hasta = [0];
  for (let i = 1; i <= pasos; i++) {
    hasta.push(
      hasta[i - 1] + Math.hypot(puntos[i].x - puntos[i - 1].x, puntos[i].y - puntos[i - 1].y),
    );
  }
  const largo = hasta[pasos];
  return {
    largo,
    en(d) {
      const lejos = Math.min(Math.max(d, 0), largo);
      let i = 0;
      while (i < pasos - 1 && hasta[i + 1] < lejos) i++;
      const tramoLargo = hasta[i + 1] - hasta[i] || 1;
      const f = (lejos - hasta[i]) / tramoLargo;
      const p = puntos[i];
      const q = puntos[i + 1];
      const tx = (q.x - p.x) / tramoLargo;
      const ty = (q.y - p.y) / tramoLargo;
      return { x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, nx: -ty, ny: tx };
    },
  };
}

/**
 * A point of one ribbon, `s` from its tail (0) to its head (1). `fase` sets it apart from the other
 * two on the spiral: three phases a third of a turn apart braid them. Together at the tail, they open
 * as they rise and close again at the head.
 */
export function puntoDeHaz(eje: EjeDeLuz, haces: HacesDeLuz, fase: number, s: number): Punto {
  const abre = Math.sin(Math.PI * (0.1 + 0.8 * s));
  const lado =
    haces.amplitud * abre * Math.sin(haces.giro + fase + s * Math.PI * 2 * haces.vueltas);
  const p = eje.en(haces.base + s * haces.largo);
  return { x: p.x + p.nx * lado, y: p.y + p.ny * lado };
}

/** One ribbon as a `path`, from its tail to its head. */
export function caminoDeHaz(eje: EjeDeLuz, haces: HacesDeLuz, fase: number): string {
  const pasos = Math.max(28, Math.ceil(haces.vueltas * 26));
  const puntos: string[] = [];
  for (let i = 0; i <= pasos; i++) {
    const p = puntoDeHaz(eje, haces, fase, i / pasos);
    puntos.push(`${n(p.x)} ${n(p.y)}`);
  }
  return `M${puntos.join(' L')}`;
}
