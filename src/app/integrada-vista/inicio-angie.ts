import type { Expresion } from '../components-draw/mascota-viva/expresiones';
import { CENTRO_DE_LA_GEMA, CONTORNO_DE_LA_GEMA } from '../components-draw/mascota-viva/gema';
import type {
  LugarDeLaIdea,
  MomentoDeLaCara,
} from '../components-draw/mascota-viva/mascota-viva.component';
import { emitirImpacto, sinMovimiento } from '../libs/muelle';
import { chispas, onda } from '../libs/rastros';
import { sonido, type Voz } from '../libs/sonido';
import { LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE } from './intercambio-del-sol';
import { LO_QUE_DECIDE, LO_QUE_PRESIENTE } from './pensamientos-de-la-colina';
import {
  HASTA_LA_NOCHE,
  tocarDespedida,
  type FaseDelPresentimiento,
  type Musica,
} from './musica-del-presentimiento';
import { tocarGolpeMusical } from './musica-de-fondo';
import { tocarColina } from './musica-de-la-colina';
import { VOCES_GRABADAS, type VozGrabada } from './voces-grabadas';
import { cintaAfinada, puntoDelVuelo, ritmoDelVuelo, tramoDelVuelo } from './estela-de-luz';
import { planDeLaRadio, sonidoDeOnda, tocarOnda, tocarRadio, type Radio } from './ruido-de-radio';
import { queHaceElToque } from './toque-de-dialogo';

/** A loop stilled while the hill waits at night: what to give back to it when the morning comes. */
interface LoopQuieto {
  readonly animacion: Animation;
  readonly efecto: KeyframeEffect;
  readonly blanco: HTMLElement | SVGElement;
  /** The inline value each property had before `commitStyles` wrote the pose over it. */
  readonly antes: readonly (readonly [string, string])[];
}

/** The properties an animation moves, written as in CSS. */
export function propiedadesAnimadas(cuadros: readonly object[]): string[] {
  const internas = new Set(['offset', 'computedOffset', 'easing', 'composite']);
  const nombres = new Set(cuadros.flatMap((c) => Object.keys(c)).filter((k) => !internas.has(k)));
  return [...nombres].map((k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase()));
}

/** How long the light of the landing lasts on the stone. */
export const LUZ_DEL_CHOQUE_MS = 520;

/** Where the falling star touched the stone, in px of the window, and how big its light was. */
export interface LuzQueLlega {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

/** The hill's last flash as it goes: where it is in the window, how big and how bright it looks. */
export interface LuzQueSeVa extends LuzQueLlega {
  readonly opacidad: number;
}

/**
 * How far the last flash reaches, in widths of its box: its gradient (`.ini__destello`) is a circle
 * sized to the corner, so it fades out at 64% of the half diagonal, past the box's own edge.
 */
export const ALCANCE_DEL_DESTELLO = (0.64 * Math.SQRT2) / 2;

/** Where the last flash is brightest, as a share of `T.destello`: the film takes it there. */
export const PICO_DEL_DESTELLO = 0.3;

/**
 * The light that opens where the star touched the stone, `ms` after the touch, on a screen of
 * `ancho` × `alto` px: its radius and how bright it is. It starts as the star's own light, at its
 * size `desde` and fully bright, so the notice's last frame hands over to it without a jump.
 */
export function luzDelChoque(
  ms: number,
  desde: number,
  ancho: number,
  alto: number,
): { readonly r: number; readonly opacidad: number } {
  const hasta = Math.max(desde, 480 * Math.sqrt((ancho * alto) / (1920 * 1080)));
  const v = Math.min(1, Math.max(0, ms / LUZ_DEL_CHOQUE_MS));
  return { r: desde + (hasta - desde) * (1 - (1 - v) ** 3), opacidad: 1 - v };
}

/**
 * Stills the endless loops still running under `raiz` and adds them to `quietos`: frozen in this
 * frame's pose and without their effect, so they hold no layer of their own. `ini--de-noche` turns
 * off the hill's own loops by CSS, but not the ones inside other components (Angie's mascot), and
 * each of those took a layer and gave a full-screen one to everything drawn above it.
 */
function aquietarLoops(raiz: HTMLElement, quietos: LoopQuieto[]): void {
  for (const animacion of raiz.getAnimations({ subtree: true })) {
    const efecto = animacion.effect;
    if (!(efecto instanceof KeyframeEffect) || animacion.playbackRate === 0) continue;
    if (efecto.getComputedTiming().iterations !== Infinity) continue;
    const blanco = efecto.target;
    if (!(blanco instanceof HTMLElement || blanco instanceof SVGElement) || efecto.pseudoElement) {
      continue; // a pseudo-element cannot keep a committed pose: it goes on as it was
    }
    const antes = propiedadesAnimadas(efecto.getKeyframes()).map(
      (p) => [p, blanco.style.getPropertyValue(p)] as const,
    );
    animacion.playbackRate = 0; // not pause(): that takes `animation-play-state` away from CSS
    try {
      animacion.commitStyles();
    } catch {
      animacion.playbackRate = 1;
      continue;
    }
    animacion.effect = null;
    quietos.push({ animacion, efecto, blanco, antes });
  }
}

function despertarLoops(quietos: LoopQuieto[]): void {
  for (const { animacion, efecto, blanco, antes } of quietos) {
    animacion.effect = efecto;
    for (const [p, v] of antes) {
      if (v) blanco.style.setProperty(p, v);
      else blanco.style.removeProperty(p);
    }
    animacion.playbackRate = 1;
  }
  quietos.length = 0;
}

/**
 * Pantalla de inicio: una mañana en la colina. Angie está sentada en la piedra del centro, mirando
 * a lo lejos, y espera ahí. Al entrar se disuelve en tres haces de luz que suben trenzados, y el
 * cielo se apaga en el universo donde empieza el prólogo. Es la costura entre la landing clara y el prólogo oscuro: sin ella, el corte
 * de día a noche era un fundido sin motivo.
 *
 * El paisaje (colina, pasto, juncos, estrellas) sale de funciones con semilla: la escena se ve igual
 * en cada visita y el template la pinta con `@for`, sin `Math.random`.
 */

/** El dibujo del paisaje mide esto (`viewBox`), anclado abajo: el piso nunca se recorta. */
export const ANCHO = 1920;
export const ALTO = 1080;
/** Dónde pisa Angie: el centro de la colina. El CSS usa el mismo número para pararla ahí. */
export const CIMA_Y = 790;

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

/** El borde de la colina del medio: una loma ancha con la cima plana justo donde va Angie. */
export function alturaDeColina(x: number): number {
  const d = (x - ANCHO / 2) / 820;
  // Meseta en el centro (d⁴ casi no sube cerca de 0) y caída suave hacia los costados.
  return CIMA_Y + 210 * Math.min(d * d * d * d * 3 + d * d * 0.5, 1.4) + 14 * Math.sin(x / 140);
}

/** El contorno de la colina como `path`, de borde a borde y cerrado por abajo. */
export function caminoDeColina(alto = alturaDeColina, paso = 40): string {
  const puntos: string[] = [];
  for (let x = -40; x <= ANCHO + 40; x += paso) puntos.push(`${x} ${alto(x).toFixed(1)}`);
  return `M${puntos.join(' L')} L${ANCHO + 40} ${ALTO} L-40 ${ALTO} Z`;
}

export interface Mata {
  /** El `d` de la mata, ya ubicado sobre la colina. */
  readonly d: string;
  readonly tono: string;
}

/**
 * Matas de pasto sobre el borde de la colina: tres o cuatro hojas curvas que nacen del piso. Se
 * saltean el centro, porque ahí pisa Angie y el pasto le taparía los pies.
 */
export function matasDePasto(semilla: number, cantidad: number, alto = alturaDeColina): Mata[] {
  const r = azar(semilla);
  const tonos = ['#3f8f74', '#4f9f80', '#5aab89', '#2f7d64'];
  const matas: Mata[] = [];
  while (matas.length < cantidad) {
    const x = r() * ANCHO;
    if (Math.abs(x - ANCHO / 2) < 150) continue;
    const y = alto(x) + 6;
    const hojas = 3 + Math.floor(r() * 2);
    let d = '';
    for (let h = 0; h < hojas; h++) {
      const largo = 26 + r() * 30;
      const inclina = (h - (hojas - 1) / 2) * 9 + (r() - 0.5) * 8;
      const px = x + (h - (hojas - 1) / 2) * 4;
      d +=
        `M${n(px - 3)} ${n(y)} Q${n(px + inclina * 0.4)} ${n(y - largo * 0.6)} ` +
        `${n(px + inclina)} ${n(y - largo)} Q${n(px + inclina * 0.3 + 3)} ${n(y - largo * 0.5)} ` +
        `${n(px + 3)} ${n(y)} Z `;
    }
    matas.push({ d: d.trim(), tono: tonos[Math.floor(r() * tonos.length)] });
  }
  return matas;
}

export interface Flor {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly color: string;
}

/** Flores sueltas en la ladera, por debajo del borde: el pasto lejano no es una franja lisa. */
export function floresDeLadera(semilla: number, cantidad: number, alto = alturaDeColina): Flor[] {
  const r = azar(semilla);
  const colores = ['#ffffff', '#ffd27a', '#ff8fb8', '#f6f0ff'];
  return Array.from({ length: cantidad }, () => {
    const x = 60 + r() * (ANCHO - 120);
    return {
      x: Math.round(x),
      y: Math.round(alto(x) + 30 + r() * 120),
      r: Math.round((3 + r() * 4) * 10) / 10,
      color: colores[Math.floor(r() * colores.length)],
    };
  });
}

export interface Junco {
  readonly d: string;
  readonly ancho: number;
}

/** Juncos del primer plano, en un costado: enmarcan la escena y son lo que mueve el viento. */
export function juncos(semilla: number, cantidad: number, lado: 1 | -1): Junco[] {
  const r = azar(semilla);
  const borde = lado === -1 ? 0 : ANCHO;
  return Array.from({ length: cantidad }, () => {
    const x = borde - lado * (r() * 300);
    const alto = 180 + r() * 260;
    const curva = -lado * (40 + r() * 70);
    return {
      d: `M${n(x)} ${ALTO + 10} Q${n(x + curva * 0.3)} ${n(ALTO - alto * 0.6)} ${n(x + curva)} ${n(ALTO - alto)}`,
      ancho: Math.round((5 + r() * 7) * 10) / 10,
    };
  });
}

/** Cuánto baja el piso a `dx` del centro: lo que hay que bajarla para que siga pisando la colina. */
export function caidaDeLaColina(dx: number, alto = alturaDeColina): number {
  return alto(ANCHO / 2 + dx) - alto(ANCHO / 2);
}

/** La pendiente del piso a `dx` del centro, en grados (positivo: baja hacia la derecha). */
export function pendienteDeLaColina(dx: number, alto = alturaDeColina): number {
  const x = ANCHO / 2 + dx;
  return (Math.atan((alto(x + 4) - alto(x - 4)) / 8) * 180) / Math.PI;
}

export interface Estrella {
  /** Posición en % del ancho y del alto: la noche cubre la pantalla entera, sin recorte. */
  readonly x: number;
  readonly y: number;
  readonly tam: number;
  /** Retraso del titileo, para que no prendan todas a la vez. */
  readonly retraso: number;
}

export function estrellas(semilla: number, cantidad: number): Estrella[] {
  const r = azar(semilla);
  return Array.from({ length: cantidad }, () => ({
    x: Math.round(r() * 1000) / 10,
    y: Math.round(r() * 780) / 10,
    tam: Math.round((1 + r() * 2.2) * 10) / 10,
    retraso: Math.round(r() * 2400),
  }));
}

/** Una letra del título, con su lugar en todo el título: entran de a una, de punta a punta. */
export interface LetraDelTitulo {
  readonly c: string;
  readonly i: number;
}

export interface PalabraDelTitulo {
  readonly texto: string;
  readonly letras: readonly LetraDelTitulo[];
  /** La palabra que va en el color de Angie. */
  readonly acento: boolean;
}

/**
 * Los renglones del título en palabras y letras. La cuenta sigue de un renglón al otro: el segundo
 * empieza a entrar cuando termina el primero, no a la vez. Las palabras no se parten al bajar.
 */
export function letrasDelTitulo(
  renglones: readonly string[],
  acentos: ReadonlySet<string> = new Set(),
): PalabraDelTitulo[][] {
  let i = 0;
  return renglones.map((renglon) =>
    renglon
      .split(' ')
      .filter(Boolean)
      .map((palabra) => ({
        texto: palabra,
        letras: [...palabra].map((c) => ({ c, i: i++ })),
        acento: acentos.has(palabra),
      })),
  );
}

/**
 * Lo que tarda cada letra de un globo en aparecer, en ms: los globos se escriben de a una letra,
 * como los diálogos de un RPG. El CSS lo toma de acá (`--tecla`) y la espera de cada globo también.
 */
export const TECLA_MS = 38;

/** Un globo escrito de a una letra: sus renglones en palabras y letras, y cuántas letras tiene. */
export interface Dicho {
  readonly renglones: PalabraDelTitulo[][];
  readonly letras: number;
}

/** `\n` corta el renglón. La cuenta de letras sigue de un renglón al otro, como en el título. */
export function letrasDelDicho(texto: string): Dicho {
  const renglones = letrasDelTitulo(texto.split('\n'));
  const letras = renglones.flat().reduce((n, p) => n + p.letras.length, 0);
  return { renglones, letras };
}

/**
 * Lo mínimo que un globo se queda antes de aceptar el toque: lo que tarda en escribirse y un respiro
 * para leer el final. Nunca menos que `piso`, el mínimo de antes, pensado para un globo corto.
 */
export function loQueTardaEnEscribirse(texto: string, piso: number): number {
  return Math.max(piso, letrasDelDicho(texto).letras * TECLA_MS + 500);
}

/**
 * La charla del sol es la del prólogo, palabra por palabra (`intercambio-del-sol.ts`): suena con
 * las mismas voces grabadas de las dos líneas del prólogo que la dicen. Los pensamientos tienen las
 * suyas, del grupo `colina`.
 */
const VOZ_DE_LA_COLINA: Readonly<Record<string, string>> = {
  [LO_QUE_DICE_EL_SOL]: 'dentro-caotico',
  [LO_QUE_RESPONDE_ANGIE]: 'voz-supongo',
  [LO_QUE_PRESIENTE]: 'colina-presiente',
  [LO_QUE_DECIDE]: 'colina-decide',
};

export function vozDeLaColina(texto: string): VozGrabada | undefined {
  const id = VOZ_DE_LA_COLINA[texto];
  return id ? VOCES_GRABADAS[id] : undefined;
}

/** Un globo hablado espera también a que termine su voz, si es más larga que lo que se escribe. */
export function loQueDuraDicho(texto: string, piso: number): number {
  return Math.max(loQueTardaEnEscribirse(texto, piso), (vozDeLaColina(texto)?.ms ?? 0) + 400);
}

export interface RayoDelSol {
  /** En grados, desde arriba y en el sentido del reloj. */
  readonly angulo: number;
  /** Uno largo y uno corto: todos iguales se leían como un engranaje. */
  readonly corto: boolean;
}

/** Los rayos del sol, parejos alrededor, alternando largos y cortos. */
export function rayosDelSol(cantidad = 12): RayoDelSol[] {
  return Array.from({ length: cantidad }, (_, i) => ({
    angulo: (360 / cantidad) * i,
    corto: i % 2 === 1,
  }));
}

function n(valor: number): string {
  return valor.toFixed(1);
}

// ─── La disolución en haces de luz ────────────────────────────────────────────────────────────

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

const tramo = (v: number, a: number, b: number): number =>
  Math.min(1, Math.max(0, (v - a) / (b - a)));
const frena = (v: number): number => 1 - (1 - v) ** 3;
const suave = (v: number): number => 0.5 - 0.5 * Math.cos(Math.PI * v);
const mezcla = (a: number, b: number, v: number): number => a + (b - a) * v;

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
 * One ribbon as a `path`, from its tail to its head. `fase` sets it apart from the other two on the
 * spiral: three phases a third of a turn apart braid them. Together at the tail, they open as they
 * rise and close again at the head.
 */
export function caminoDeHaz(eje: EjeDeLuz, haces: HacesDeLuz, fase: number): string {
  const pasos = Math.max(28, Math.ceil(haces.vueltas * 26));
  const puntos: string[] = [];
  for (let i = 0; i <= pasos; i++) {
    const s = i / pasos;
    const abre = Math.sin(Math.PI * (0.1 + 0.8 * s));
    const lado =
      haces.amplitud * abre * Math.sin(haces.giro + fase + s * Math.PI * 2 * haces.vueltas);
    const p = eje.en(haces.base + s * haces.largo);
    puntos.push(`${n(p.x + p.nx * lado)} ${n(p.y + p.ny * lado)}`);
  }
  return `M${puntos.join(' L')}`;
}

// ─── En pantalla ───────────────────────────────────────────────────────────────────────────────

/**
 * Tiempos de la despedida, en ms. El golpe que la abre es rápido; lo que sigue (quedar suspendida,
 * volverse luz, que caiga la noche) es lento a propósito: es la transición y tiene que verse.
 */
const T = {
  idea: 240,
  /**
   * The radio alone, before her first thought: the tap turns on a radio, not a dialogue. Long
   * enough for the four rings of the first burst to leave the sun before she thinks (0.6 s apart).
   */
  sintonizar: 2000,
  /**
   * Lo mínimo de cada globo (la voz del sol, la respuesta de Angie y sus dos pensamientos): lo que
   * tarda en entrar y leerse. Después espera el toque de quien mira.
   */
  oir: 1100,
  responder: 1500,
  /** El globo de la respuesta condensándose en la luz que sube al sol. */
  hacerseLuz: 380,
  presentir: 1200,
  pensar: 1000,
  decidir: 220,
  anticipar: 380,
  /** The light of the answer: it is born where the bubble shrank, and rises to the sun. */
  nacer: 340,
  subir: 1500,
  /** How long ago the end of its tail was: longer, a longer tail. */
  estela: 260,
  absorber: 280,
  destello: 800,
};

/** Cuánto de la pendiente acompaña su cuerpo: sentada se acomoda a la ladera. */
const INCLINA_SENTADA = 0.45;

/** Angie's lights on the hill. The prologue's fusion takes the first two: what collides is them. */
export const COLORES_DE_LUZ = ['#ff5fa8', '#ffc65c', '#ffffff', '#ff8ac9'];
/** The three ribbons she turns into: magenta, gold and her pink. */
const COLORES_DE_HAZ = [COLORES_DE_LUZ[0], COLORES_DE_LUZ[1], COLORES_DE_LUZ[3]];
/** Each scene's ribbons get their own gradient ids: two hills on a page would share them. */
let hacesCreados = 0;

/**
 * How long the morning takes to come after Angie lands on the stone: the night lifts and the sun
 * rises. Long enough to be watched, short enough not to wait for it.
 */
export const ALBA_MS = 2200;
/** Angie comes back out of the light: she grows past her size and settles. */
const VUELVE_MS = 650;

export interface InicioAngie {
  /**
   * La colina aparece (el aviso se fue): entra el título de a poco y suena su música, que sigue
   * hasta que se toca para entrar.
   */
  revelar(): void;
  /**
   * Angie is falling as light: the hill waits for her at night, with stars, without the sun and
   * without her on the stone. Called just before it is drawn again under the notice's clouds.
   */
  anochecer(): void;
  /**
   * The light touched the stone and the notice is gone: the light opens on the stone, Angie comes
   * back out of it and the sun rises (`ALBA_MS`).
   */
  aterrizar(luz: LuzQueLlega): void;
  /**
   * Angie se desarma en luz y el cielo se hace noche. Resuelve cuando se puede pasar al prólogo or,
   * with `hastaElPico`, at the brightest of the last flash: the film that follows takes that light
   * and turns it into its cursor, so it has to come before the light is gone.
   */
  despedir(opciones?: { readonly hastaElPico?: boolean }): Promise<void>;
  /** The last flash as it is right now, or `null` if there was none (reduced motion, not yet). */
  luzQueSeVa(): LuzQueSeVa | null;
  dispose(): void;
}

/** Lo que la escena le pide al cuerpo de Angie. La escena la lleva; el paso y la pose son de ella. */
export interface AngieDeLaColina {
  /** `deUna`: ya sentada, sin la bajada. */
  sentarse(deUna?: boolean): void;
  /** The face the scene keeps her in (`null` gives hers back): it says what each moment feels. */
  expresar?(cara: Expresion | null): void;
  /** The faces of her gestures while she waits on her own. */
  darCaras?(caras: Partial<Record<MomentoDeLaCara, Expresion>>): void;
  /** Where she keeps her lamp, whatever her face says (`null`: where her face puts it). */
  guardarLaIdea?(donde: LugarDeLaIdea): void;
}

/** From the radio starting until it wakes her: its first ring has grown by then. */
const LA_RADIO_LA_DESPIERTA_MS = 900;

/**
 * Her faces on the hill, moment by moment: she lands and waits in silence, her small gestures each
 * with their own face, and the farewell goes from nostalgia to silence. The faces are the five of
 * `expresiones.ts`; none is tied to her sitting (docs/historia, Angie's art direction).
 */
export const CARAS_DE_LA_COLINA = {
  aterriza: 'silencio',
  alba: 'neutral',
  espera: 'silencio',
  entrar: 'silencio',
  radio: 'neutral',
  presiente: 'nostalgia',
  oye: 'no_intervenir',
  responde: 'nostalgia',
  luz: 'silencio',
  decide: 'nostalgia',
  anticipa: 'neutral',
  disuelve: 'silencio',
} as const satisfies Record<string, Expresion>;

/**
 * While she waits: what each of her gestures and your touch make her face say. Not your pointer:
 * her silence holds while it moves (Damian, 2026-12-18), or with a mouse she was almost never in it.
 */
export const CARAS_DE_LA_ESPERA: Partial<Record<MomentoDeLaCara, Expresion>> = {
  mirarIdea: 'guia',
  mirarAlrededor: 'neutral',
  mirarLejos: 'nostalgia',
  balancearPies: 'neutral',
  tocada: 'neutral',
};

/**
 * Le da vida a la escena ya pintada: Angie sentada en la piedra del centro, tocar el
 * cielo o la colina deja su rastro y la sacude (vía `emitirImpacto`, el mismo golpe que usa todo el
 * recorrido), y `despedir` corre la salida.
 */
export function initInicioAngie(host: HTMLElement, cuerpo?: AngieDeLaColina): InicioAngie {
  const encontrada = host.querySelector<HTMLElement>('.tusi__overlay');
  // Igual que la landing: sin escena, que se note acá y no como un Entrar que no hace nada.
  if (!encontrada) throw new Error('inicio-angie: falta .tusi__overlay en el host');
  const escena: HTMLElement = encontrada;
  const angie = escena.querySelector<HTMLElement>('.ini__angie');
  const piedra = escena.querySelector<HTMLElement>('.ini__piedra');
  const luces = escena.querySelector<HTMLElement>('.ini__luces');
  const dicho = escena.querySelector<HTMLElement>('.ini__dicho');
  const animaciones = new Set<Animation>();
  let cerrado = false;
  /** Ya tocaron para entrar: la escena deja de responder a los toques de entrar. */
  let yendose = false;
  let musica: Musica | null = null;
  let colina: Musica | null = null;
  let radio: Radio | null = null;
  /** The dissolution's frame loop and ribbons while it runs, and how to give her body back. */
  let disolucion = 0;
  let haces: SVGSVGElement | null = null;
  let limpiarDisolucion: (() => void) | null = null;
  let destelloFinal: HTMLElement | null = null;
  let soltarEnElPico = false;
  // Lo que se crea a mano no lleva el atributo de encapsulación de Angular: sin él, el CSS del
  // componente no lo alcanza y la luz quedaba como un span sin estilo.
  const enc = escena.getAttributeNames().find((a) => a.startsWith('_ngcontent'));
  const crear = (clase: string): HTMLSpanElement => {
    const el = document.createElement('span');
    el.className = clase;
    if (enc) el.setAttribute(enc, '');
    return el;
  };

  /** Dónde arrancó el último toque: un arrastre de Angie que termina en otro lado no es entrar. */
  let desde: Punto | null = null;
  const alTocar = (e: PointerEvent): void => {
    if (e.button !== 0 || yendose) return;
    desde = { x: e.clientX, y: e.clientY };
    const material = (e.target as Element | null)?.closest<SVGElement>('[data-material]')?.dataset[
      'material'
    ];
    if (!material) return;
    const r = escena.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (material === 'pasto') {
      onda(escena, x, y, 'rgba(47, 125, 100, 0.55)', 120);
      chispas(escena, x, y, '#5aab89', 6);
    } else {
      chispas(escena, x, y, '#ffc65c', 7);
    }
    emitirImpacto(escena, { x: e.clientX, y: e.clientY, fuerza: material === 'pasto' ? 0.5 : 0.3 });
  };
  escena.addEventListener('pointerdown', alTocar);

  // Se entra tocando en cualquier lugar: buscar un botón chico en la escena era tarea. El toque pasa
  // por la lamparita (la entrada con nombre, a la que llega Tab), así hay un solo camino para entrar.
  const entrada = escena.querySelector<HTMLElement>('[data-role="entrar"]');
  const alClic = (e: MouseEvent): void => {
    const tocado = e.target as Element | null;
    if (!entrada || !desde || tocado?.closest('button, a, label, input')) return;
    const arrastre = Math.hypot(e.clientX - desde.x, e.clientY - desde.y) > 8;
    desde = null;
    if (!arrastre) entrada.click();
  };
  escena.addEventListener('click', alClic);

  // Mientras la bajada y el llamado van entrando no se puede entrar: un toque a mitad cortaba la
  // portada antes de terminar de leerla. Se frena en captura, antes del listener de la lamparita.
  let listo = false;
  const alLlegar = (e: AnimationEvent): void => {
    if ((e.target as Element | null)?.classList?.contains('ini__llamado')) listo = true;
  };
  const frenarEntrada = (e: MouseEvent): void => {
    if (listo || !(e.target as Element | null)?.closest('[data-role="entrar"], .ini__llamado')) {
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  // Suena con el anillo y no con un reloj aparte: así va pegado al dibujo aunque la pestaña se pause.
  const alSalirUnaOnda = (e: AnimationEvent): void => {
    if (e.animationName.includes('interferencia')) return;
    if (!(e.target as Element | null)?.parentElement?.classList.contains('ini__radio')) return;
    const limpia = escena.classList.contains('ini--oye');
    if (!limpia && !escena.classList.contains('ini--radio')) return;
    // While she thinks the signal stays quiet: a beep under her line drowned her out.
    if (escena.classList.contains('ini--piensa')) return;
    const salida = sonido().salida();
    if (salida) tocarOnda(salida, sonidoDeOnda(limpia));
  };
  escena.addEventListener('animationend', alLlegar);
  escena.addEventListener('animationstart', alSalirUnaOnda);
  escena.addEventListener('click', frenarEntrada, true);

  // Angie ya está sentada en la piedra del centro cuando se la ve: el aviso de auriculares se aleja
  // y la escena aparece con ella ahí. Va con `translate`/`rotate` sueltos porque la despedida anima
  // el `transform` de este mismo elemento.
  const unidad = (): number =>
    Math.max(escena.clientWidth / ANCHO, escena.clientHeight / ALTO) || 1;
  const ubicarEn = (el: HTMLElement, x: number, inclinar: number): string => {
    const u = unidad();
    const grados = pendienteDeLaColina(x) * inclinar;
    el.style.translate = `${(x * u).toFixed(1)}px ${(caidaDeLaColina(x) * u).toFixed(1)}px`;
    const inclina = `${grados.toFixed(2)}deg`;
    el.style.rotate = inclina;
    return inclina;
  };
  const ubicar = (): void => {
    if (piedra) ubicarEn(piedra, 0, INCLINA_SENTADA);
    if (!angie) return;
    // La nube del pensamiento la desinclina: un texto torcido se leía como un error.
    angie.style.setProperty('--inclina', ubicarEn(angie, 0, INCLINA_SENTADA));
  };
  ubicar();
  escena.classList.add('ini--sentada');
  // She waits with the lamp at her chest from the first time she is seen, and through every face.
  cuerpo?.guardarLaIdea?.('pecho');
  cuerpo?.sentarse(true);
  // Un cambio de tamaño cambia cuánto mide la colina en píxeles: se reacomoda en la piedra.
  const alRedimensionar = (): void => {
    if (!escena.classList.contains('ini--saliendo')) ubicar();
  };
  window.addEventListener('resize', alRedimensionar);

  const animar = (
    el: Element,
    cuadros: Keyframe[],
    opciones: KeyframeAnimationOptions,
  ): Promise<void> => {
    const a = el.animate(cuadros, { fill: 'forwards', ...opciones });
    animaciones.add(a);
    return a.finished.then(
      () => undefined,
      () => undefined,
    );
  };
  const esperar = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));

  /**
   * Un globo que se escribe y espera que lo pasen: los pensamientos los pasa la persona, no un
   * reloj. A medio escribir, el toque lo termina de escribir (`ini--escrito`); escrito, lo pasa
   * (`queHaceElToque`). `ms` es lo que tarda en escribirse solo. El teclado va en `document`: el
   * foco nunca está en la escena.
   */
  let soltarToque: (() => void) | null = null;
  const pensamiento = (texto: string, piso: number): Promise<void> =>
    new Promise((ok) => {
      const empezo = performance.now();
      const ms = loQueDuraDicho(texto, piso);
      const grabada = vozDeLaColina(texto) !== undefined;
      // The cue says a tap will pass: it waits for the voice too, not only for the writing.
      escena.style.setProperty('--sigue', `${Math.round(ms)}ms`);
      let completadoEn: number | null = null;
      const listo = (): void => {
        escena.removeEventListener('click', alClicDeAvance);
        document.removeEventListener('keydown', alTecla);
        soltarToque = null;
        // En el mismo cuadro que el globo que se va: sus letras vuelven a esperar a que se encoja.
        escena.classList.remove('ini--escrito');
        ok();
      };
      const tocar = (): void => {
        const ahora = performance.now() - empezo;
        const hace = queHaceElToque(ahora, ms, completadoEn);
        if (hace === 'pasar') {
          // Passed before its voice ended: it does not go on under the next bubble.
          if (ahora < ms) sonido().callar();
          listo();
        }
        if (hace !== 'completar') return;
        completadoEn = ahora;
        escena.classList.add('ini--escrito');
        // Los blips duraban lo que tardaba en escribirse: seguían hablando sobre el globo ya escrito.
        // A recording is the line itself: completing the text does not cut it halfway.
        if (!grabada) sonido().callar();
      };
      // Sonido y pausa hacen lo suyo: no pasan el pensamiento.
      const alClicDeAvance = (e: MouseEvent): void => {
        if (!(e.target as Element | null)?.closest('.ini__ajustes')) tocar();
      };
      const alTecla = (e: KeyboardEvent): void => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        tocar();
      };
      escena.addEventListener('click', alClicDeAvance);
      document.addEventListener('keydown', alTecla);
      soltarToque = listo;
    });

  /** Cada globo se le dice también a quien escucha la pantalla: el dibujo está oculto. */
  const contar = (texto: string): void => {
    if (dicho) dicho.textContent = texto.replace(/\n/g, ' ');
  };
  /**
   * Un globo hablado: lo cuenta y suena con los blips de quien lo dice, como en el prólogo. Los
   * blips duran lo que tarda en escribirse: suena mientras aparece.
   */
  const decir = (quien: Voz, texto: string): void => {
    contar(texto);
    const voz = vozDeLaColina(texto);
    const escribir = letrasDelDicho(texto).letras * TECLA_MS;
    sonido().hablar(
      quien,
      texto.replace(/\n/g, ' '),
      Math.max(escribir, voz?.ms ?? 0),
      voz?.archivo,
    );
  };

  /**
   * Un pensamiento suena solo con su voz grabada: sin ella queda callado, como antes. Unos blips
   * dirían que habla en voz alta.
   */
  const pensar = (texto: string): void => {
    contar(`${texto}…`);
    sonido().decirGrabada(vozDeLaColina(texto)?.archivo ?? null);
  };

  /**
   * La respuesta no se apaga donde la dijo: se vuelve luz y sube al sol, que es de donde vino la
   * voz. Así se lee como un mensaje que se manda. El globo entero volando se veía raro: un cartel
   * que cruza el cielo. Hecho luz es el mismo idioma de la despedida, que todavía no llegó.
   */
  const enviarAlSol = async (): Promise<void> => {
    const globo = escena.querySelector<HTMLElement>('.ini__dice');
    const sol = escena.querySelector<HTMLElement>('.ini__sol');
    if (!globo || !sol || !luces || sinMovimiento()) return;
    const g = globo.getBoundingClientRect();
    const s = sol.getBoundingClientRect();
    const o = escena.getBoundingClientRect();
    const desde = { x: g.left + g.width / 2 - o.left, y: g.top + g.height / 2 - o.top };
    const hasta = { x: s.left + s.width / 2 - o.left, y: s.top + s.height / 2 - o.top };
    // El globo se condensa en su centro mientras se carga de luz; del punto nace la luz.
    animar(
      globo,
      [
        { transformOrigin: '50% 50%', transform: 'scale(1)', filter: 'brightness(1)', opacity: 1 },
        {
          transformOrigin: '50% 50%',
          transform: 'scale(0.04)',
          filter: 'brightness(2.2) drop-shadow(0 0 18px #ff8ac9)',
          opacity: 0,
        },
      ],
      { duration: T.hacerseLuz, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
    );
    await subirLuz(desde, hasta, T.hacerseLuz * 0.55);
    if (cerrado) return;
    // El sol la recibe: late, y queda una onda donde llegó.
    animar(sol, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], {
      duration: T.absorber * 1.4,
      easing: 'ease-out',
      fill: 'none',
    });
    onda(escena, hasta.x, hasta.y, 'rgba(255, 210, 110, 0.75)', s.width * 1.6);
    chispas(escena, hasta.x, hasta.y, '#ffc65c', 8);
  };

  /** The farewell's theme runs on through both thoughts; turning into light is its sting. */
  const sonar = (cual: FaseDelPresentimiento): void => {
    if (cual !== 'luz') return;
    tocarGolpeMusical('luz');
    musica?.apagar(HASTA_LA_NOCHE);
  };

  async function despedir(opciones?: { readonly hastaElPico?: boolean }): Promise<void> {
    if (yendose) return;
    yendose = true;
    soltarEnElPico = opciones?.hastaElPico ?? false;
    escena.classList.add('ini--saliendo');
    cuerpo?.darCaras?.({});
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.entrar);
    // Faded out with the farewell; only hidden by opacity, they stayed in the tab order. The lamp
    // too: pressed, it does nothing more, and kept focused its ring floated alone after she left.
    escena
      .querySelectorAll<HTMLElement>('.ini__ajustes, .tusi__ov-capbar, .ini__foco')
      .forEach((x) => (x.inert = true));
    // La de la colina se va mientras entra la de la despedida: las dos en re, se funden.
    colina?.apagar(2.4);
    colina = null;
    if (sinMovimiento() || !angie || !luces) return;
    // El toque abrió el audio: la música acompaña desde los pensamientos hasta que cae la noche.
    musica = tocarDespedida();

    // Primero se ve la idea prenderse (el CSS la enciende con `ini--saliendo`): es la causa, toque
    // donde toque.
    const foco = escena.querySelector<HTMLElement>('.ini__foco');
    if (foco) {
      const r = escena.getBoundingClientRect();
      const b = foco.getBoundingClientRect();
      const x = b.left + b.width / 2 - r.left;
      const y = b.top + b.height * 0.42 - r.top;
      onda(escena, x, y, 'rgba(255, 200, 90, 0.7)', b.width * 2.4);
      chispas(escena, x, y, '#ffc65c', 12);
    }
    await esperar(T.idea);
    if (cerrado) return;
    // Primero se cruza una radio: estática y ondas que salen del sol, una señal que todavía no se
    // entiende. Ella la oye antes que nadie y lo presiente.
    escena.classList.add('ini--radio');
    // Las voces de la colina se bajan mientras suena la radio: llegan a tiempo.
    sonido().precargar(
      [LO_QUE_PRESIENTE, LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE, LO_QUE_DECIDE].flatMap(
        (t) => vozDeLaColina(t)?.archivo ?? [],
      ),
    );
    const salidaDeRadio = sonido().salida();
    radio = salidaDeRadio ? tocarRadio(salidaDeRadio, planDeLaRadio()) : null;
    // She stays in her silence a while after entering, and the radio wakes her from it: woken at
    // once, the silence lasted a blink and read as a twitch.
    await esperar(LA_RADIO_LA_DESPIERTA_MS);
    if (cerrado) return;
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.radio);
    await esperar(T.sintonizar - LA_RADIO_LA_DESPIERTA_MS);
    if (cerrado) return;
    escena.classList.add('ini--piensa');
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.presiente);
    // They are here: the lamp she waited with goes up, once, and stays up until she leaves.
    cuerpo?.guardarLaIdea?.('arriba');
    // Her thought comes in silence: even low, the static under it was still heard.
    radio?.apagar(0.8);
    radio = null;
    sonar('presiente');
    pensar(LO_QUE_PRESIENTE);
    await pensamiento(LO_QUE_PRESIENTE, T.presentir);
    if (cerrado) return;
    // The signal comes in: the sun's voice arrives clean. It is the crew's talk in the cockpit,
    // heard from the other side: it sounds with the captain's voice.
    escena.classList.remove('ini--piensa');
    escena.classList.replace('ini--radio', 'ini--oye');
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.oye);
    decir('cap', LO_QUE_DICE_EL_SOL);
    await pensamiento(LO_QUE_DICE_EL_SOL, T.oir);
    if (cerrado) return;
    escena.classList.replace('ini--oye', 'ini--responde');
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.responde);
    decir('mascota', LO_QUE_RESPONDE_ANGIE);
    await pensamiento(LO_QUE_RESPONDE_ANGIE, T.responder);
    if (cerrado) return;
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.luz);
    await enviarAlSol();
    if (cerrado) return;
    escena.classList.remove('ini--responde');
    // La luz se vuelve dorada antes de que caiga la noche: un día que se apaga de golpe no es un
    // atardecer, es un corte. Arranca con la decisión: "la hora" que llegó es la de este atardecer,
    // a serene farewell and not a glad one.
    escena.classList.add('ini--atardecer', 'ini--piensa', 'ini--piensa-2');
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.decide);
    acercarse();
    sonar('decide');
    pensar(LO_QUE_DECIDE);
    await pensamiento(LO_QUE_DECIDE, T.pensar);
    if (cerrado) return;
    escena.classList.remove('ini--piensa', 'ini--piensa-2');
    abrirse();
    sonar('luz');
    // The light comes back to her chest before she turns into it.
    cuerpo?.guardarLaIdea?.('pecho');
    await esperar(T.decidir);
    if (cerrado) return;
    // Anticipación: se agacha y se estira, como quien toma impulso.
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.anticipa);
    await animar(
      angie,
      [
        { transform: 'scale(1, 1)' },
        { transform: 'scale(1.08, 0.86)', offset: 0.45 },
        { transform: 'scale(0.94, 1.1)' },
      ],
      { duration: T.anticipar, easing: 'ease-out' },
    );
    if (cerrado) return;

    await disolverse();
  }

  /**
   * The key moment, close (lecciones L6): from "Así que… La hora ha llegado…" the camera moves in on
   * her slowly, centred on her face. Not with reduced motion, where nothing travels.
   */
  function acercarse(): void {
    if (sinMovimiento() || !angie) return;
    const r = escena.getBoundingClientRect();
    const a = angie.getBoundingClientRect();
    escena.style.setProperty('--acerca-x', `${Math.round(a.left + a.width / 2 - r.left)}px`);
    escena.style.setProperty('--acerca-y', `${Math.round(a.top + a.height * 0.4 - r.top)}px`);
    escena.classList.add('ini--de-cerca');
  }

  /** As she gathers herself to leave, it opens again: her light needs the whole sky to reach the sun. */
  function abrirse(): void {
    if (!escena.classList.contains('ini--de-cerca')) return;
    escena.classList.add('ini--se-abre');
    escena.classList.remove('ini--de-cerca');
  }

  async function camaraAbierta(): Promise<void> {
    const viajes = escena
      .getAnimations()
      .filter((a) => a instanceof CSSTransition && a.transitionProperty === 'scale');
    await Promise.all(viajes.map((a) => a.finished.catch(() => undefined)));
    escena.classList.remove('ini--se-abre');
  }

  /**
   * She turns into light without coming apart: eyes closed, she floats up, her gem resonates, the
   * body dissolves while three ribbons of light are born from her center and braid upwards, and
   * they cross the sky to the sun, lighting the clouds and waking the stars on their way, and go
   * into it as a last flash. Frame by frame from one clock
   * (`cuerpoQueSeDisuelve`, `hacesDeLuz`): one source of time for body and light, so the ribbons
   * are born exactly where the body goes.
   */
  async function disolverse(): Promise<void> {
    if (!angie || !luces) return;
    // Everything below measures the screen to send her light to the sun: the camera has to be back.
    await camaraAbierta();
    if (cerrado) return;
    const mascota = angie.querySelector<HTMLElement>('app-mascota-viva') ?? angie;
    // In silence her arms hold the lamp to her chest: the hug goes with her limbs, and the arms it
    // hides stay hidden (an opacity set here would win over the one that hides them).
    const abrazada = cuerpo?.expresar !== undefined;
    const extremidades = [
      ...angie.querySelectorAll<SVGElement>(
        abrazada ? '.mv__extremidad, .mv__abrazo' : '.mv__extremidad',
      ),
    ].filter((el) => !abrazada || !el.closest('.mv__brazo'));
    const aristas = angie.querySelector<SVGElement>('.mv__aristas');
    // The lamp in sight: in the hug, the one she holds to her chest; the raised arm's is hidden.
    const lampara = angie.querySelector<SVGGraphicsElement>(
      abrazada ? '.mv__abrazo-lampara' : '.mv__lampara',
    );
    const halo = angie.querySelector<SVGElement>('.mv__halo');
    const sombra = angie.querySelector<SVGElement>('.mv__sombra');
    const de = (clase: string): SVGElement | null => angie.querySelector<SVGElement>(clase);
    const mechonesDelante = de('.mv__mechones');
    const mechonesAtras = de('.mv__mechones-atras');
    const cristal = de('.mv__cristal');
    const resplandor = de('.mv__resplandor');
    const rayos = de('.mv__rayos-de-luz');
    const chispasDeLuz = de('.mv__chispas-de-luz');
    const gema = de('.mv__gema');
    const cantos = [...angie.querySelectorAll<SVGElement>('.mv__canto')];
    const cara = [de('.mv__placa'), de('.mv__rasgos')];
    const sol = escena.querySelector<HTMLElement>('.ini__sol');
    // Her body stays drawn until the light takes it: the parts fade, not the whole of her.
    const tocados = [
      mascota,
      ...extremidades,
      aristas,
      lampara,
      halo,
      sombra,
      cristal,
      resplandor,
      chispasDeLuz,
      gema,
      ...cara,
      ...cantos,
      mechonesDelante,
      mechonesAtras,
    ].filter((el) => el !== null);
    limpiarDisolucion = (): void => {
      cuerpo?.expresar?.(null);
      cuerpo?.guardarLaIdea?.('pecho');
      for (const el of tocados) {
        for (const p of ['opacity', 'transform', 'transform-origin', 'filter', 'translate']) {
          el.style.removeProperty(p);
        }
        el.style.removeProperty('scale');
        el.style.removeProperty('transition');
      }
      rayos?.removeAttribute('transform');
      rayos?.style.removeProperty('opacity');
      mechonesDelante?.replaceChildren();
      mechonesAtras?.replaceChildren();
      haces?.remove();
    };

    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.disuelve);
    // The stretch of the anticipation relaxes while she floats up.
    animar(angie, [{ transform: 'scale(0.94, 1.1)' }, { transform: 'scale(1, 1)' }], {
      duration: DISOLUCION_MS * FASES_DE_LA_DISOLUCION.resonancia,
      easing: 'ease-out',
    });
    // The night starts to fall with her: her light is what is left in the sky.
    escena.classList.add('ini--noche');
    halo?.style.setProperty('transition', 'none');

    const caja = mascota.getBoundingClientRect();
    const origen = escena.getBoundingClientRect();
    const centro = {
      x: caja.left + caja.width / 2 - origen.left,
      y: caja.top + caja.height * 0.55 - origen.top,
    };
    const alcance = caja.width;
    // Her light goes back to the sun, where the scene's light comes from. With no sun, up to near
    // the top of the sky.
    const cajaDelSol = sol?.getBoundingClientRect();
    const eje = cajaDelSol
      ? ejeHaciaElSol(
          centro,
          {
            x: cajaDelSol.left + cajaDelSol.width / 2 - origen.left,
            y: cajaDelSol.top + cajaDelSol.height / 2 - origen.top,
          },
          origen.height * 0.12,
        )
      : ejeRecto(centro, centro.y - origen.height * 0.07);
    const llegada = eje.en(eje.largo);
    // The lamp's light goes into her center, where the ribbons are born. As a light of the scene
    // and not the lamp itself: the lamp hangs behind the gem, and moved there it went out of sight.
    // Measured when it leaves, from the bulb: her arms may still be bringing it to her chest.
    const deLaLampara = (): Punto | null => {
      const ctm = lampara?.getScreenCTM();
      if (!ctm) return null;
      const foco = new DOMPoint(184, 320).matrixTransform(ctm);
      return { x: foco.x - origen.left, y: foco.y - origen.top };
    };
    let absorbida = false;

    const ns = 'http://www.w3.org/2000/svg';
    const svg = (nombre: string): SVGElement => document.createElementNS(ns, nombre);

    // The wisps live in her own drawing, in front of and behind her, so they follow her body.
    const idMechon = `ini-mechon-${++hacesCreados}`;
    const tonosDeMechon = [
      ['#ff7fc0', '#ffc8e6'],
      ['#ffb38a', '#ffe8cc'],
      ['#ff5fa8', '#ffd2ec'],
    ];
    if (mechonesDelante) {
      const defsDeMechon = svg('defs');
      tonosDeMechon.forEach(([raiz, punta], k) => {
        // Along the wisp's own box, bottom to top: bright at the root, gone at the tip.
        const g = svg('linearGradient');
        g.id = `${idMechon}-${k}`;
        for (const [x, y, nombre] of [
          ['0', '1', 'x1'],
          ['0', '0', 'x2'],
        ] as const) {
          g.setAttribute(nombre, x);
          g.setAttribute(nombre.replace('x', 'y'), y);
        }
        for (const [offset, color, opacidad] of [
          ['0', raiz, '0.35'],
          ['0.3', raiz, '0.8'],
          ['0.7', punta, '0.45'],
          ['1', punta, '0'],
        ]) {
          const parada = svg('stop');
          parada.setAttribute('offset', offset);
          parada.setAttribute('stop-color', color);
          parada.setAttribute('stop-opacity', opacidad);
          g.appendChild(parada);
        }
        defsDeMechon.appendChild(g);
      });
      mechonesDelante.appendChild(defsDeMechon);
    }
    // Each wisp twice: a wide faint one and its body. Layered like that they read as soft light
    // and not as cut-out shapes, without a blur filter.
    const mechones = mechonesDe(CONTORNO_DE_LA_GEMA, CENTRO_DE_LA_GEMA).map((m) => {
      const grupo = m.delante ? mechonesDelante : mechonesAtras;
      const capas = [
        { ensancha: 1.9, opacidad: 0.3 },
        { ensancha: 1, opacidad: 0.85 },
      ].map(({ ensancha, opacidad }) => {
        const p = svg('path');
        p.setAttribute('fill', `url(#${idMechon}-${m.tono})`);
        p.setAttribute('opacity', String(opacidad));
        grupo?.appendChild(p);
        return { p, ensancha };
      });
      return { m, capas };
    });
    haces = svg('svg') as SVGSVGElement;
    haces.setAttribute('aria-hidden', 'true');
    haces.setAttribute('width', String(origen.width));
    haces.setAttribute('height', String(origen.height));
    haces.style.cssText =
      'position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:4';
    const defs = svg('defs');
    haces.appendChild(defs);
    const id = `ini-haz-${++hacesCreados}`;
    // One gradient per color, tail clear and head bright: all ribbons share where they start and
    // end, so the gradients move together.
    const gradientes = [...COLORES_DE_HAZ, '#ffffff'].map((color, k) => {
      const g = svg('linearGradient');
      g.id = `${id}-${k}`;
      g.setAttribute('gradientUnits', 'userSpaceOnUse');
      for (const [offset, opacidad] of [
        ['0', '0'],
        ['0.55', '0.85'],
        ['1', '1'],
      ]) {
        const parada = svg('stop');
        parada.setAttribute('offset', offset);
        parada.setAttribute('stop-color', color);
        parada.setAttribute('stop-opacity', opacidad);
        g.appendChild(parada);
      }
      defs.appendChild(g);
      return g;
    });
    // The clouds the light crosses light up from inside: a copy of each over the night, since
    // under it the night's multiply darkened the glow back into the cloud.
    const brilloDeNube = svg('radialGradient');
    brilloDeNube.id = `${id}-nube`;
    for (const [offset, color, opacidad] of [
      ['0', '#fff3fa', '0.95'],
      ['0.5', '#ff8ac9', '0.6'],
      ['1', '#ffc65c', '0.15'],
    ]) {
      const parada = svg('stop');
      parada.setAttribute('offset', offset);
      parada.setAttribute('stop-color', color);
      parada.setAttribute('stop-opacity', opacidad);
      brilloDeNube.appendChild(parada);
    }
    defs.appendChild(brilloDeNube);
    const nubes = [...escena.querySelectorAll<SVGPathElement>('.ini__nubes path')].flatMap(
      (nube) => {
        const ctm = nube.getScreenCTM();
        const r = nube.getBoundingClientRect();
        if (!ctm || !r.width) return [];
        const copia = svg('path');
        copia.setAttribute('d', nube.getAttribute('d') ?? '');
        const { a, b: mb, c: mc, d, e, f } = ctm;
        copia.setAttribute(
          'transform',
          `matrix(${[a, mb, mc, d, e - origen.left, f - origen.top].map(n).join(' ')})`,
        );
        copia.setAttribute('fill', `url(#${id}-nube)`);
        copia.setAttribute('opacity', '0');
        haces!.appendChild(copia);
        return [
          {
            copia,
            x: r.left + r.width / 2 - origen.left,
            y: r.top + r.height / 2 - origen.top,
            rx: r.width / 2,
            ry: r.height / 2,
            luz: 0,
            cruzada: false,
          },
        ];
      },
    );
    // The stars along the way wake as it passes.
    const estrellasDelCamino = [...escena.querySelectorAll<HTMLElement>('.ini__estrella')].map(
      (el) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          x: r.left + r.width / 2 - origen.left,
          y: r.top + r.height / 2 - origen.top,
          despierta: false,
        };
      },
    );
    // Each ribbon: a wide soft halo, its colored body and a white core. Strokes and not a blur
    // filter: a filter would take a layer as big as the screen.
    const cintas = COLORES_DE_HAZ.map((_, k) => {
      const trazos = [
        { gradiente: k, ancho: 3.2, opacidad: 0.3 },
        { gradiente: k, ancho: 1, opacidad: 1 },
        { gradiente: COLORES_DE_HAZ.length, ancho: 0.3, opacidad: 0.9 },
      ].map(({ gradiente, ancho, opacidad }) => {
        const p = svg('path');
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', `url(#${id}-${gradiente})`);
        p.setAttribute('stroke-linecap', 'round');
        p.setAttribute('stroke-linejoin', 'round');
        p.setAttribute('stroke-opacity', String(opacidad));
        haces!.appendChild(p);
        return { p, ancho };
      });
      return { trazos, fase: (k * Math.PI * 2) / COLORES_DE_HAZ.length };
    });
    luces.appendChild(haces);

    let destello: Promise<void> | null = null;
    const chispeadas = new Set<number>();
    const motas = new Set<number>();
    const F = FASES_DE_LA_DISOLUCION;
    let recibida = false;
    let polvo = 0;
    await new Promise<void>((listo) => {
      const empezo = performance.now();
      let anterior = empezo;
      const pintar = (ahora: number): void => {
        if (cerrado) return listo();
        const t = Math.min(FIN_DE_LA_DISOLUCION, (ahora - empezo) / DISOLUCION_MS);
        const paso = Math.min(ahora - anterior, 50);
        anterior = ahora;
        const c = cuerpoQueSeDisuelve(t);
        mascota.style.transformOrigin = '50% 70%';
        mascota.style.transform = `translateY(${n(-c.levita)}px) scaleY(${c.estira.toFixed(3)})`;
        const opacidad = (el: SVGElement | null, v: number): void =>
          el?.style.setProperty('opacity', v.toFixed(3));
        for (const e of extremidades) opacidad(e, c.extremidades);
        opacidad(aristas, c.aristas);
        opacidad(cristal, c.cristal);
        opacidad(resplandor, c.resplandor);
        // The sparkles twinkle: a slow beat on top of the glow.
        opacidad(chispasDeLuz, c.resplandor * (0.75 + 0.25 * Math.sin(t * 40)));
        rayos?.setAttribute('transform', `rotate(${n(t * 40)} 565 500)`);
        opacidad(rayos, c.rayos);
        // The plate's dark edges pale with the crystal: dark, they framed the face like a mask.
        for (const e of cantos) opacidad(e, 1 - 0.75 * c.cristal);
        opacidad(gema, c.gema);
        for (const e of cara) opacidad(e, c.cara);
        const segundos = (ahora - empezo) / 1000;
        for (const { m, capas } of mechones) {
          const d = caminoDeMechon(m, c.mechones, c.sueltan, segundos);
          for (const { p, ensancha } of capas) {
            p.setAttribute(
              'd',
              ensancha === 1 || !d
                ? d
                : caminoDeMechon(
                    { ...m, ancho: m.ancho * ensancha },
                    c.mechones,
                    c.sueltan,
                    segundos,
                  ),
            );
          }
        }
        // Pink and gold motes come off her edges as she dissolves, twice.
        for (const [k, cuando] of [0.4, 0.47].entries()) {
          if (t < cuando || motas.has(k)) continue;
          motas.add(k);
          const ctm = (mechonesDelante as SVGGraphicsElement | null)?.getScreenCTM();
          if (!ctm) continue;
          CONTORNO_DE_LA_GEMA.forEach((p, i) => {
            if ((i + k) % 2) return;
            const q = new DOMPoint(p.x, p.y).matrixTransform(ctm);
            chispas(escena, q.x - origen.left, q.y - origen.top, i % 3 ? '#ff8ac9' : '#ffd27a', 3);
          });
        }
        opacidad(mechonesDelante, c.mechonesVisibles);
        opacidad(mechonesAtras, c.mechonesVisibles);
        sombra?.style.setProperty('opacity', (1 - c.lampara).toFixed(3));
        // The lamp flares, its light leaves it, and it goes out.
        lampara?.style.setProperty('opacity', (1 - suave(tramo(c.lampara, 0.2, 0.6))).toFixed(3));
        halo?.style.setProperty('opacity', Math.min(1, c.lampara * 3).toFixed(3));
        if (!absorbida && t >= FASES_DE_LA_DISOLUCION.disolucion) {
          absorbida = true;
          const desde = deLaLampara();
          if (desde) absorber(desde, centro);
        }

        const h = hacesDeLuz(t, alcance, eje.largo);
        const cola = eje.en(h.base);
        const cabeza = eje.en(h.base + Math.max(h.largo, 1));
        for (const g of gradientes) {
          for (const [k, v] of [
            ['x1', cola.x],
            ['y1', cola.y],
            ['x2', cabeza.x],
            ['y2', cabeza.y],
          ] as const) {
            g.setAttribute(k, n(v));
          }
        }
        for (const { trazos, fase } of cintas) {
          const d = caminoDeHaz(eje, h, fase);
          for (const { p, ancho } of trazos) {
            p.setAttribute('d', d);
            p.setAttribute('stroke-width', n(Math.max(0.6, h.grosor * ancho)));
          }
        }
        haces!.style.opacity = h.opacidad.toFixed(3);
        // Sparkles around the ribbons while they braid: at their heads, twice.
        for (const [k, cuando] of [0.62, 0.72].entries()) {
          if (t < cuando || chispeadas.has(k)) continue;
          chispeadas.add(k);
          cintas.forEach(({ fase }, i) => {
            const p = eje.en(h.base + h.largo * 0.9);
            const lado = h.amplitud * 0.5 * Math.sin(h.giro + fase + Math.PI * 2);
            chispas(escena, p.x + p.nx * lado, p.y + p.ny * lado, COLORES_DE_HAZ[i], 4);
          });
        }
        if (t >= F.viaje && t < F.llegada) {
          // Stardust left behind, falling as the head goes on.
          polvo -= paso;
          if (polvo <= 0) {
            polvo = 80;
            chispas(escena, cabeza.x, cabeza.y, COLORES_DE_LUZ[((ahora / 80) % 4) | 0], 2);
          }
          for (const e of estrellasDelCamino) {
            if (e.despierta || Math.hypot(e.x - cabeza.x, e.y - cabeza.y) > alcance * 0.5) continue;
            e.despierta = true;
            // No first or last frame: it flares up from wherever its own twinkle is, and back.
            e.el.animate([{ scale: '4', boxShadow: '0 0 10px 3px #ff8ac9', offset: 0.2 }], {
              duration: 1100,
              easing: 'ease-out',
            });
            chispas(escena, e.x, e.y, '#ffd27a', 3);
          }
        }
        for (const nube of nubes) {
          const dentro = Math.hypot((cabeza.x - nube.x) / nube.rx, (cabeza.y - nube.y) / nube.ry);
          const cerca = h.opacidad * Math.min(1, Math.max(0, 1 - (dentro - 0.6) / 1.4));
          nube.luz = Math.max(cerca, nube.luz - paso / 700);
          nube.copia.setAttribute('opacity', (0.8 * suave(nube.luz)).toFixed(3));
          if (!nube.cruzada && dentro < 1 && t >= F.viaje) {
            nube.cruzada = true;
            chispas(escena, cabeza.x, cabeza.y, '#fff3fa', 6);
          }
        }
        if (t >= F.llegada && !recibida) {
          recibida = true;
          recibir(llegada, sol);
          // The film takes the last flash at its brightest, and only the light: by then the hill
          // has to be the same night the film is born in, or it would vanish under the light.
          if (soltarEnElPico) escena.classList.add('ini--oscuro');
        }
        if (t >= FIN_DE_LA_DISOLUCION) {
          destello = destellar(llegada, sol);
          return listo();
        }
        disolucion = requestAnimationFrame(pintar);
      };
      disolucion = requestAnimationFrame(pintar);
    });
    disolucion = 0;
    haces?.remove();
    haces = null;
    await (destello ?? destellar(llegada, sol));
  }

  /** The sun takes her light in: it beats, and a ring and sparks are left where it came in. */
  function recibir(donde: Punto, sol: HTMLElement | null): void {
    if (cerrado) return;
    if (sol) {
      const tam = sol.getBoundingClientRect().width;
      animar(sol, [{ scale: '1' }, { scale: '1.22' }, { scale: '1' }], {
        duration: T.absorber * 1.6,
        easing: 'ease-out',
        fill: 'none',
      });
      onda(escena, donde.x, donde.y, 'rgba(255, 210, 110, 0.8)', tam * 1.8);
    }
    chispas(escena, donde.x, donde.y, '#ffc65c', 10);
  }

  /** The lamp's light, flying into her center while the body dissolves around it. */
  function absorber(desde: Punto, hasta: Punto): void {
    if (!luces) return;
    const luz = crear('ini__luz ini__luz--mensaje');
    luz.style.setProperty('--luz', COLORES_DE_LUZ[1]);
    luz.style.left = `${desde.x}px`;
    luz.style.top = `${desde.y}px`;
    luz.appendChild(crear('ini__nucleo'));
    luces.appendChild(luz);
    const dx = n(hasta.x - desde.x);
    const dy = n(hasta.y - desde.y);
    void animar(
      luz,
      [
        { transform: 'translate(0, 0) scale(0.6)', opacity: 0 },
        { transform: 'translate(0, 0) scale(1.4)', opacity: 1, offset: 0.25 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.7)`, opacity: 1, offset: 0.85 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 },
      ],
      { duration: DISOLUCION_MS * 0.2, easing: 'ease-in' },
    ).then(() => luz.remove());
  }

  /** The last flash, where the ribbons went: behind it the prologue's black comes in. */
  function destellar(donde: Punto, sol: HTMLElement | null): Promise<void> {
    if (cerrado || !luces) return Promise.resolve();
    escena.classList.add('ini--oscuro');
    const destello = crear('ini__destello');
    destello.style.left = `${donde.x}px`;
    destello.style.top = `${donde.y}px`;
    luces.appendChild(destello);
    destelloFinal = destello;
    // Handed to the film, the sun goes into the flash before it is taken: the film draws no sun.
    const sinSol = soltarEnElPico ? T.destello * PICO_DEL_DESTELLO : T.destello;
    if (sol) animar(sol, [{ opacity: 1 }, { opacity: 0 }], { duration: sinSol });
    // Handed to the film, it is held at its crest, where its light barely changes: the page's
    // clock runs behind the compositor's, and held on the slope the gap showed as a flare at the
    // cut. Easing each stretch puts the crest exactly at its offset, with no slope.
    const luz = destello.animate(
      [
        {
          opacity: 0,
          transform: 'translate(-50%, -50%) scale(0.2)',
          ...(soltarEnElPico ? { easing: 'ease-out' } : {}),
        },
        {
          opacity: 1,
          transform: 'translate(-50%, -50%) scale(1)',
          offset: PICO_DEL_DESTELLO,
          ...(soltarEnElPico ? { easing: 'ease-in' } : {}),
        },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
      ],
      { duration: T.destello, easing: soltarEnElPico ? 'linear' : 'ease-out', fill: 'forwards' },
    );
    animaciones.add(luz);
    const apagado = luz.finished.then(
      () => undefined,
      () => undefined,
    );
    if (!soltarEnElPico) return apagado;
    // On the animation's own clock, not a timer: with slow frames (a huge screen) a timer fired
    // before the flash had even grown, and the film took a light that was not there yet.
    return new Promise<void>((listo) => {
      const mirar = (): void => {
        const ms = Number(luz.currentTime ?? 0);
        if (cerrado || luz.playState !== 'running' || ms >= T.destello * PICO_DEL_DESTELLO) {
          // Held there for the film, which fades it into its cursor. Running, the compositor went
          // on fading it ahead of what the page measured, and the film's light flared up at the cut.
          luz.pause();
          listo();
          return;
        }
        requestAnimationFrame(mirar);
      };
      requestAnimationFrame(mirar);
    });
  }

  /** Measured, not computed: the film may come late, and then it takes what is left of the light. */
  function luzQueSeVa(): LuzQueSeVa | null {
    if (!destelloFinal?.isConnected) return null;
    const caja = destelloFinal.getBoundingClientRect();
    // The hill fades out as a whole once entered: the flash is as bright as all its parents let it.
    let opacidad = 1;
    for (let x: Element | null = destelloFinal; x; x = x.parentElement) {
      opacidad *= Number(getComputedStyle(x).opacity);
      if (x === escena) break;
    }
    return {
      x: caja.left + caja.width / 2,
      y: caja.top + caja.height / 2,
      r: caja.width * ALCANCE_DEL_DESTELLO,
      opacidad,
    };
  }

  /**
   * Her answer turned into light, on its way to the sun: it is born where the bubble shrank, takes a
   * breath and leaves in an arc, with the way it came as its tail (`estela-de-luz.ts`). Head and tail
   * run on one clock, so the tail always ends in the head.
   */
  function subirLuz(salida: Punto, sol: Punto, retraso: number): Promise<void> {
    const luz = crear('ini__luz ini__luz--mensaje');
    luz.style.setProperty('--luz', COLORES_DE_LUZ[3]);
    luz.style.opacity = '0';
    luz.style.left = luz.style.top = '0';
    luz.appendChild(crear('ini__nucleo'));
    const ns = 'http://www.w3.org/2000/svg';
    const dibujo = document.createElementNS(ns, 'svg');
    dibujo.setAttribute('class', 'ini__estela');
    if (enc) dibujo.setAttribute(enc, '');
    const id = `ini-estela-${++hacesCreados}`;
    const degrade = document.createElementNS(ns, 'linearGradient');
    degrade.id = id;
    degrade.setAttribute('gradientUnits', 'userSpaceOnUse');
    for (const [donde, opacidad] of [
      ['0', '0'],
      ['0.55', '0.5'],
      ['1', '1'],
    ]) {
      const parada = document.createElementNS(ns, 'stop');
      parada.setAttribute('offset', donde);
      parada.setAttribute('stop-opacity', opacidad);
      parada.setAttribute('stop-color', COLORES_DE_LUZ[0]);
      degrade.appendChild(parada);
    }
    dibujo.appendChild(degrade);
    // A wide faint glow, the tail itself and a white thread inside it.
    const cintas = [
      { ancho: 30, opacidad: 0.22, color: `url(#${id})` },
      { ancho: 15, opacidad: 0.9, color: `url(#${id})` },
      { ancho: 5, opacidad: 0.9, color: '#fff' },
    ].map(({ ancho, opacidad, color }) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('fill', color);
      p.setAttribute('opacity', String(opacidad));
      dibujo.appendChild(p);
      return { p, ancho };
    });
    luces!.append(dibujo, luz);
    return new Promise((ok) => {
      let empezo: number | null = null;
      let polvo = 0;
      const pintar = (ahora: number): void => {
        empezo ??= ahora + retraso;
        const ms = ahora - empezo;
        const cabeza = ritmoDelVuelo((ms - T.nacer) / T.subir);
        // The tail is where the head was a moment ago: long when it runs, gathered as it goes in.
        const cola = ritmoDelVuelo((ms - T.nacer - T.estela) / T.subir);
        if (cerrado || cola >= 1) {
          dibujo.remove();
          luz.remove();
          return ok();
        }
        const p = puntoDelVuelo(salida, sol, cabeza);
        const nace = Math.min(1, Math.max(0, ms / T.nacer));
        // Lights up past its size and settles; inside the sun it goes out.
        const late = nace < 0.45 ? (nace / 0.45) * 1.7 : 1.7 - 0.7 * ((nace - 0.45) / 0.55);
        luz.style.transform = `translate(${n(p.x)}px, ${n(p.y)}px) scale(${n(late)})`;
        luz.style.opacity = cabeza >= 1 ? '0' : String(Math.min(1, nace * 3));
        const camino = tramoDelVuelo(salida, sol, cola, cabeza);
        for (const [k, v] of [
          ['x1', camino[0].x],
          ['y1', camino[0].y],
          ['x2', p.x],
          ['y2', p.y],
        ] as const) {
          degrade.setAttribute(k, n(v));
        }
        for (const { p: cinta, ancho } of cintas)
          cinta.setAttribute('d', cintaAfinada(camino, ancho));
        if (cabeza > 0.04 && cabeza < 0.96 && ahora - polvo > 110) {
          polvo = ahora;
          chispas(escena, p.x, p.y, COLORES_DE_LUZ[((ahora / 110) % 4) | 0], 2);
        }
        requestAnimationFrame(pintar);
      };
      requestAnimationFrame(pintar);
    });
  }

  /** The dawn's frame loop, while it runs, and the loops it holds still until the morning. */
  let alba = 0;
  const quietos: LoopQuieto[] = [];
  /** The light of the landing, while it is on the stone. */
  let luzDeLaLlegada: HTMLElement | null = null;

  function anochecer(): void {
    if (cerrado || yendose || sinMovimiento()) return;
    escena.classList.add('ini--de-noche');
    // Night at once, not after the penumbra's slow fade: it is about to be seen.
    escena.querySelector<HTMLElement>('.ini__penumbra')?.style.setProperty('transition', 'none');
    aquietarLoops(escena, quietos);
  }

  /** The light of the landing, at its biggest, at `x`, `y` of the scene. */
  function luzEn(x: number, y: number, r: number): HTMLElement {
    const el = document.createElement('span');
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText =
      `position:absolute;left:${x}px;top:${y}px;` +
      `width:${2 * r}px;height:${2 * r}px;margin:${-r}px 0 0 ${-r}px;border-radius:50%;` +
      'pointer-events:none;z-index:30;background:radial-gradient(closest-side,#fff6fb,' +
      'rgba(255,138,201,.85) 25%,rgba(255,63,166,0))';
    escena.appendChild(el);
    return el;
  }

  /**
   * Angie comes back out of the light, sitting on the stone, and the morning comes. Frame by frame
   * and not with transitions: each one took a layer of its own, and with the night multiplying a
   * loaded PC ran out of video memory and the hill went missing a frame. The light of the landing
   * is drawn here too, in the hill's one layer: the notice that drew it is gone from this frame.
   */
  function aterrizar(llega: LuzQueLlega): void {
    if (cerrado || alba || !escena.classList.contains('ini--de-noche')) return;
    cuerpo?.expresar?.(CARAS_DE_LA_COLINA.aterriza);
    let despierta = false;
    const penumbra = escena.querySelector<HTMLElement>('.ini__penumbra');
    const estrellas = escena.querySelector<HTMLElement>('.ini__cielo-noche');
    const sol = escena.querySelector<HTMLElement>('.ini__sol');
    const conEstilo = [penumbra, estrellas, sol, angie].filter((el) => el !== null);
    const tramo = (v: number, a: number, b: number): number =>
      Math.min(1, Math.max(0, (v - a) / (b - a)));
    const suave = (v: number): number => 0.5 - 0.5 * Math.cos(Math.PI * v);
    const frena = (v: number): number => 1 - (1 - v) ** 3;
    const o = escena.getBoundingClientRect();
    const { width: ancho, height: alto } = o;
    const radioFinal = luzDelChoque(LUZ_DEL_CHOQUE_MS, llega.r, ancho, alto).r;
    luzDeLaLlegada = luzEn(llega.x - o.left, llega.y - o.top, radioFinal);
    let reloj = 0;
    let cielo = 0;
    // The sky waits three frames: the notice's layer takes a couple of frames to give its memory
    // back, and the night redrawn every frame asks for it.
    let esperaDelCielo = 3;
    let anterior = performance.now();
    let cuadros = 0;
    const pintar = (ahora: number): void => {
      // Angie's loops start again when she changes state on the way in: still them again while
      // the dawn begins, or each one brings its layers back.
      if (cuadros++ < 12) aquietarLoops(escena, quietos);
      // A hitch is not skipped: the dawn goes on where it was.
      const paso = Math.max(0, Math.min(ahora - anterior, 50));
      anterior = ahora;
      reloj += paso;
      if (esperaDelCielo-- <= 0) cielo += paso;
      if (luzDeLaLlegada) {
        const luz = luzDelChoque(reloj, llega.r, ancho, alto);
        luzDeLaLlegada.style.opacity = luz.opacidad.toFixed(3);
        luzDeLaLlegada.style.scale = (luz.r / radioFinal).toFixed(4);
        if (reloj >= LUZ_DEL_CHOQUE_MS) {
          luzDeLaLlegada.remove();
          luzDeLaLlegada = null;
        }
      }
      // She grows past her size and settles.
      const v = Math.min(1, reloj / VUELVE_MS);
      const escala =
        v < 0.45 ? 0.25 + 0.87 * frena(v / 0.45) : 1.12 - 0.12 * suave((v - 0.45) / 0.55);
      angie?.style.setProperty('opacity', Math.min(1, v * 4).toFixed(3));
      angie?.style.setProperty('scale', escala.toFixed(4));
      const p = Math.min(1, cielo / ALBA_MS);
      // Halfway into the morning she opens her eyes to it.
      if (!despierta && p >= 0.5) {
        despierta = true;
        cuerpo?.expresar?.(CARAS_DE_LA_COLINA.alba);
      }
      if (p > 0) {
        penumbra?.style.setProperty('opacity', (1 - suave(p)).toFixed(3));
        estrellas?.style.setProperty('opacity', (1 - tramo(p, 0, 0.6)).toFixed(3));
        const sube = frena(tramo(p, 0.2, 1));
        sol?.style.setProperty('opacity', sube.toFixed(3));
        sol?.style.setProperty('translate', `0 ${(45 * (1 - sube)).toFixed(2)}%`);
      }
      if (p < 1) {
        alba = requestAnimationFrame(pintar);
        return;
      }
      escena.classList.remove('ini--de-noche');
      // The loops wake three frames after the night stops multiplying: the memory it frees takes
      // a couple of frames to come back, and asking for both at once is what left holes.
      let espera = 3;
      const despertar = (): void => {
        if (--espera > 0) {
          alba = requestAnimationFrame(despertar);
          return;
        }
        alba = 0;
        despertarLoops(quietos);
      };
      alba = requestAnimationFrame(despertar);
      for (const el of conEstilo) {
        for (const prop of ['opacity', 'translate', 'scale', 'transition']) {
          // Angie keeps her place on the stone: her `translate` is set by `ubicar`.
          if (el !== angie || prop !== 'translate') el.style.removeProperty(prop);
        }
      }
    };
    pintar(anterior);
    if (piedra) {
      const o = escena.getBoundingClientRect();
      const r = piedra.getBoundingClientRect();
      const x = r.left + r.width / 2 - o.left;
      const y = r.top + r.height * 0.8 - o.top;
      onda(escena, x, y, 'rgba(255, 138, 201, 0.6)', r.width * 1.4);
      chispas(escena, x, y, '#ff8ac9', 10);
      chispas(escena, x, y, '#ffffff', 6);
      // The landing shakes the hill's grass like a touch does, only harder.
      emitirImpacto(escena, { x: r.left + r.width / 2, y: r.top + r.height * 0.8, fuerza: 0.9 });
    }
  }

  return {
    anochecer,
    aterrizar,
    revelar(): void {
      if (cerrado || yendose || colina) return;
      escena.classList.add('ini--revelada');
      // She waits in silence, and her small gestures, your pointer and your touch bring her out of it.
      cuerpo?.expresar?.(CARAS_DE_LA_COLINA.espera);
      cuerpo?.darCaras?.(CARAS_DE_LA_ESPERA);
      // Sin movimiento el llamado ya está a la vista: no hay animación que esperar.
      if (sinMovimiento()) listo = true;
      colina = tocarColina(() => sonido().salidaDeMusica());
    },
    despedir,
    luzQueSeVa,
    dispose(): void {
      cerrado = true;
      cancelAnimationFrame(alba);
      cancelAnimationFrame(disolucion);
      limpiarDisolucion?.();
      despertarLoops(quietos);
      luzDeLaLlegada?.remove();
      colina?.apagar();
      musica?.apagar();
      radio?.apagar(0.2);
      soltarToque?.();
      escena.removeEventListener('pointerdown', alTocar);
      escena.removeEventListener('click', alClic);
      escena.removeEventListener('animationend', alLlegar);
      escena.removeEventListener('animationstart', alSalirUnaOnda);
      escena.removeEventListener('click', frenarEntrada, true);
      window.removeEventListener('resize', alRedimensionar);
      animaciones.forEach((a) => a.cancel());
      animaciones.clear();
      luces?.replaceChildren();
    },
  };
}
