import { emitirImpacto, sinMovimiento } from '../libs/muelle';
import { chispas, onda } from '../libs/rastros';
import { sonido, type Voz } from '../libs/sonido';
import { LO_QUE_DICE_EL_SOL, LO_QUE_RESPONDE_ANGIE } from './intercambio-del-sol';
import { LO_QUE_DECIDE, LO_QUE_PRESIENTE } from './pensamientos-de-la-colina';
import {
  HASTA_LA_NOCHE,
  SOSTENIDO,
  planDeFase,
  planDelFondo,
  tocarPresentimiento,
  type FaseDelPresentimiento,
  type Musica,
} from './musica-del-presentimiento';
import { tocarColina } from './musica-de-la-colina';
import { VOCES_GRABADAS, type VozGrabada } from './voces-grabadas';
import { planDeLaRadio, sonidoDeOnda, tocarOnda, tocarRadio } from './ruido-de-radio';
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
 * a lo lejos, y espera ahí. Al entrar se desarma en sus
 * piezas, cada pieza se vuelve una estela de luz que sube, y el cielo se apaga en el universo donde
 * empieza el prólogo. Es la costura entre la landing clara y el prólogo oscuro: sin ella, el corte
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

export interface Dispersion {
  readonly dx: number;
  readonly dy: number;
  readonly giro: number;
}

/** How far the fan opens to each side, in degrees from straight up. */
export const ABANICO_ABRE = 80;

/** A piece as the fan sees it: where it is and how big (half its longest side), on screen. */
export interface PiezaSuelta extends Punto {
  readonly radio: number;
}

/**
 * Where each piece goes when she comes apart: a fan that opens upwards around her face. In screen
 * pixels, scaled to `alcance` (Angie's width): on a phone she fills the width and a fixed jump threw
 * her off the screen.
 *
 * The pieces keep their left-to-right order, each one taking a slice of the fan as wide as it is
 * big, and the big ones go further: pushed straight out from the center, the ones below sank into
 * the grass, the ones at the center shot off at random, and the halves of the shield piled up into
 * one blob. Near and far alternate, so two neighbours also part in depth.
 *
 * `hueco` is the room to each side of the center. On a narrow screen a piece that would not fit
 * comes in from the side and keeps its height: held against the edge it was cut in half, and swung
 * up along its ring the big ones piled up in one column.
 */
export function abanico(
  centro: Punto,
  piezas: readonly PiezaSuelta[],
  alcance: number,
  hueco = Infinity,
): Dispersion[] {
  const angulos = piezas.map((p) => {
    const dx = p.x - centro.x;
    const dy = p.y - centro.y;
    // A piece on the center has no "outward": it stays in the middle of the fan.
    return Math.hypot(dx, dy) < 1 ? 0 : Math.atan2(dx, -dy);
  });
  // Straight below, left and right meet: the side it sits on decides, not the sign of a rounding.
  const lado = (i: number): number =>
    Math.abs(Math.abs(angulos[i]) - Math.PI) < 0.35
      ? Math.sign(piezas[i].x - centro.x || 1) * Math.PI
      : angulos[i];
  const orden = piezas.map((_, i) => i).sort((a, b) => lado(a) - lado(b));
  // A floor for the slice: a crumb still needs room of its own.
  const ancho = (i: number): number => Math.max(piezas[i].radio, alcance * 0.08);
  const todo = orden.reduce((suma, i) => suma + ancho(i), 0);
  const resultado: Dispersion[] = new Array(piezas.length);
  const abre = (ABANICO_ABRE * Math.PI) / 180;
  let recorrido = 0;
  orden.forEach((i, k) => {
    const r = azar(k * 977 + 13);
    const t = todo > 0 ? (recorrido + ancho(i) / 2) / todo : 0.5;
    recorrido += ancho(i);
    const angulo = -abre + 2 * abre * t;
    // Every piece lands on the fan, wherever it started: moved from where they were, two pieces
    // from different places could end up on top of each other.
    const lejos = alcance * (k % 2 ? 0.78 : 0.55) + piezas[i].radio * 0.8 + alcance * 0.04 * r();
    const tope = Math.max(0, hueco - piezas[i].radio);
    const x = centro.x + entre(Math.sin(angulo) * lejos, -tope, tope);
    // The edges of the fan lie almost flat: the lift keeps them above where her heart was.
    const y = centro.y - Math.cos(angulo) * lejos - alcance * 0.08;
    const hacia = Math.sign(angulo) || 1;
    resultado[i] = {
      dx: Math.round(x - piezas[i].x),
      dy: Math.round(y - piezas[i].y),
      // Each side spins outwards, like petals opening: random spins read as debris.
      giro: Math.round(hacia * (20 + r() * 45)),
    };
  });
  return resultado;
}

export interface Estela {
  /** Hacia dónde apunta la estela, en grados (0 = hacia arriba). */
  readonly angulo: number;
  readonly largo: number;
}

/** La estela de luz de cada pieza: mira hacia el punto del cielo donde convergen todas. */
export function estela(desde: Punto, hasta: Punto): Estela {
  const dx = hasta.x - desde.x;
  const dy = hasta.y - desde.y;
  return {
    angulo: Math.round((Math.atan2(dx, -dy) * 180) / Math.PI),
    largo: Math.round(Math.hypot(dx, dy)),
  };
}

/**
 * Her heart: the back of the gem and her face on it share this `data-pieza` and stay together at
 * the center of the fan, smiling, while the rest opens around them.
 */
const CORAZON = 'corazon';

/** Pieces that move as one, and where they jump, in screen pixels. */
interface Grupo extends Dispersion {
  readonly els: readonly SVGGraphicsElement[];
}

/** What `els` cover together on screen. */
function cajaDe(els: readonly Element[]): DOMRect {
  const cajas = els.map((el) => el.getBoundingClientRect());
  const izq = Math.min(...cajas.map((b) => b.left));
  const arriba = Math.min(...cajas.map((b) => b.top));
  return new DOMRect(
    izq,
    arriba,
    Math.max(...cajas.map((b) => b.right)) - izq,
    Math.max(...cajas.map((b) => b.bottom)) - arriba,
  );
}

function centroDe(els: readonly Element[]): Punto {
  const b = cajaDe(els);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

/** The piece `p` hangs from (the arm, for the lamp), if any. */
function colgadaDe(p: Element): Element | null {
  return p.parentElement?.closest('[data-pieza]') ?? null;
}

/**
 * A move on screen in the units of the piece's own drawing: its `translate` lives in its parent's
 * space, which the body's pose scales and turns.
 */
function enSuDibujo(p: SVGGraphicsElement, x: number, y: number): Punto {
  const m = (p.parentNode as SVGGraphicsElement | null)?.getScreenCTM?.()?.inverse();
  return m ? { x: m.a * x + m.c * y, y: m.b * x + m.d * y } : { x, y };
}

function entre(valor: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, valor));
}

function n(valor: number): string {
  return valor.toFixed(1);
}

// ─── En pantalla ───────────────────────────────────────────────────────────────────────────────

/**
 * Tiempos de la despedida, en ms. El golpe que la abre es rápido; lo que sigue (quedar suspendida,
 * volverse luz, que caiga la noche) es lento a propósito: es la transición y tiene que verse.
 */
const T = {
  idea: 240,
  /** La radio sola, antes del primer pensamiento: el toque prende una radio, no un diálogo. */
  sintonizar: 1100,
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
  /** The seams open before she bursts: without it the pieces were simply elsewhere a frame later. */
  abrir: 160,
  dispersar: 900,
  flotar: 650,
  cargar: 260,
  condensar: 200,
  nacer: 340,
  escalon: 95,
  subir: 1500,
  absorber: 280,
  destello: 800,
};

/** Cuánto de la pendiente acompaña su cuerpo: sentada se acomoda a la ladera. */
const INCLINA_SENTADA = 0.45;

/** Angie's lights on the hill. The prologue's fusion takes the first two: what collides is them. */
export const COLORES_DE_LUZ = ['#ff5fa8', '#ffc65c', '#ffffff', '#ff8ac9'];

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
  /** Angie se desarma en luz y el cielo se hace noche. Resuelve cuando se puede pasar al prólogo. */
  despedir(): Promise<void>;
  dispose(): void;
}

/** Lo que la escena le pide al cuerpo de Angie. La escena la lleva; el paso y la pose son de ella. */
export interface AngieDeLaColina {
  /** `deUna`: ya sentada, sin la bajada. */
  sentarse(deUna?: boolean): void;
  /** Sonríe: la cara de quien ya decidió. */
  sonreir?(): void;
}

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
  let radio: Musica | null = null;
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
    const salida = sonido().salida();
    if (salida) tocarOnda(salida, sonidoDeOnda(limpia));
  };
  escena.addEventListener('animationend', alLlegar);
  escena.addEventListener('animationstart', alSalirUnaOnda);
  escena.addEventListener('animationiteration', alSalirUnaOnda);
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
    await subirLuz(desde, hasta, '#ff8ac9', T.hacerseLuz * 0.55, 'ini__luz--mensaje');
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

  /** Lo que suena: el fondo sigue, y cada momento trae su fase y apaga la anterior. */
  let fase: Musica | null = null;
  const sonar = (cual: FaseDelPresentimiento): void => {
    const salida = sonido().salida();
    fase?.apagar();
    fase = salida ? tocarPresentimiento(salida, planDeFase(cual)) : null;
    if (cual === 'luz') musica?.apagar(HASTA_LA_NOCHE);
  };

  async function despedir(): Promise<void> {
    if (yendose) return;
    yendose = true;
    escena.classList.add('ini--saliendo');
    // Faded out with the farewell; only hidden by opacity, they stayed in the tab order.
    escena
      .querySelectorAll<HTMLElement>('.ini__ajustes, .tusi__ov-capbar')
      .forEach((x) => (x.inert = true));
    // La de la colina se va mientras entra la de la despedida: las dos en re, se funden.
    colina?.apagar(2.4);
    colina = null;
    if (sinMovimiento() || !angie || !luces) return;
    // El toque abrió el audio: la música acompaña desde los pensamientos hasta que cae la noche.
    const salida = sonido().salida();
    if (salida) musica = tocarPresentimiento(salida, planDelFondo(SOSTENIDO));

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
    await esperar(T.sintonizar);
    if (cerrado) return;
    escena.classList.add('ini--piensa');
    sonar('presiente');
    pensar(LO_QUE_PRESIENTE);
    await pensamiento(LO_QUE_PRESIENTE, T.presentir);
    if (cerrado) return;
    // La señal entra: la estática se va y la voz del sol llega limpia. Es la charla que la
    // tripulación tiene en la cabina, oída del otro lado: suena con la voz del capitán.
    escena.classList.remove('ini--piensa');
    escena.classList.replace('ini--radio', 'ini--oye');
    radio?.apagar(0.5);
    radio = null;
    decir('cap', LO_QUE_DICE_EL_SOL);
    await pensamiento(LO_QUE_DICE_EL_SOL, T.oir);
    if (cerrado) return;
    escena.classList.replace('ini--oye', 'ini--responde');
    decir('mascota', LO_QUE_RESPONDE_ANGIE);
    await pensamiento(LO_QUE_RESPONDE_ANGIE, T.responder);
    if (cerrado) return;
    await enviarAlSol();
    if (cerrado) return;
    escena.classList.remove('ini--responde');
    // La luz se vuelve dorada antes de que caiga la noche: un día que se apaga de golpe no es un
    // atardecer, es un corte. Arranca con la decisión: "la hora" que llegó es la de este atardecer,
    // y la dice sonriendo.
    escena.classList.add('ini--atardecer', 'ini--piensa', 'ini--piensa-2');
    cuerpo?.sonreir?.();
    sonar('decide');
    pensar(LO_QUE_DECIDE);
    await pensamiento(LO_QUE_DECIDE, T.pensar);
    if (cerrado) return;
    escena.classList.remove('ini--piensa', 'ini--piensa-2');
    sonar('luz');
    await esperar(T.decidir);
    if (cerrado) return;
    // Anticipación: se agacha y se estira, como quien toma impulso.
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

    // Only the pieces of the drawing on screen: seated, the front body is off and its pieces would
    // measure zero, so their light would be born in the corner of the screen.
    const visibles = [...angie.querySelectorAll<SVGGraphicsElement>('[data-pieza]')].filter(
      (p) => p.getBoundingClientRect().width > 0,
    );
    // Pieces that share a name move as one (her heart: the gem's back and the face on it). A piece
    // hanging from another (the lamp in the hand) flies with it: on its own, the arm's springs
    // kept moving it and it never landed where it was sent.
    const porNombre = new Map<string, SVGGraphicsElement[]>();
    const sueltas = visibles.filter((p) => !colgadaDe(p));
    sueltas.forEach((p, i) => {
      const nombre = p.dataset['pieza'] || `#${i}`;
      porNombre.set(nombre, [...(porNombre.get(nombre) ?? []), p]);
    });
    const caja = angie.getBoundingClientRect();
    const origen = escena.getBoundingClientRect();
    const centro = { x: caja.left + caja.width / 2, y: caja.top + caja.height * 0.55 };
    const corazon = porNombre.get(CORAZON);
    const resto = [...porNombre].filter(([k]) => k !== CORAZON).map(([, els]) => els);
    const margen = 24;
    const salto = abanico(
      centro,
      resto.map((els) => {
        const b = cajaDe(els);
        return { ...centroDe(els), radio: Math.max(b.width, b.height) / 2 };
      }),
      caja.width,
      Math.min(centro.x - origen.left, origen.right - centro.x) - margen,
    );
    const grupos: Grupo[] = resto.map((els, i) => ({ els, ...salto[i] }));
    // Her heart stays at the center of the fan, still smiling: it only rises a little.
    const delCorazon = corazon ? grupos.length : -1;
    if (corazon) grupos.push({ els: corazon, dx: 0, dy: -Math.round(caja.width * 0.12), giro: -6 });

    // The pieces that hang from another let go with a little turn, and become light on their own.
    for (const p of visibles) {
      const de = colgadaDe(p);
      const g = de && grupos.find((x) => x.els.some((el) => el === de));
      if (g) grupos.push({ els: [p], dx: 0, dy: 0, giro: Math.sign(g.giro) * 25 });
    }

    const total = T.abrir + T.dispersar + T.flotar;
    for (const g of grupos) {
      const c = centroDe(g.els);
      // Last guard against the edge: the whole piece stays on screen, not only its center. On a
      // wide monitor she is big and the top of the fan grazed the top of the window.
      const b = cajaDe(g.els);
      const mx = Math.min(margen + b.width / 2, origen.width / 2);
      const my = Math.min(margen + b.height / 2, origen.height / 2);
      const dx = entre(c.x + g.dx, origen.left + mx, origen.right - mx) - c.x;
      const dy = entre(c.y + g.dy, origen.top + my, origen.bottom - my) - c.y;
      const quieta = g.dx === 0 && g.dy === 0;
      for (const p of g.els) {
        // Opens at the seams, flies out and stays adrift: that still moment is where one looks.
        const a = quieta ? { x: 0, y: 0 } : enSuDibujo(p, dx, dy);
        const deriva = quieta ? a : enSuDibujo(p, dx * 1.08, dy * 1.08 - 10);
        const giro = g.giro;
        animar(
          p,
          [
            { translate: '0px 0px', rotate: '0deg', easing: 'ease-out' },
            {
              translate: `${n(a.x * 0.05)}px ${n(a.y * 0.05)}px`,
              rotate: `${n(giro * 0.04)}deg`,
              offset: T.abrir / total,
              easing: 'cubic-bezier(0.2, 0.75, 0.3, 1)',
            },
            {
              translate: `${n(a.x)}px ${n(a.y)}px`,
              rotate: `${giro}deg`,
              offset: (T.abrir + T.dispersar) / total,
              easing: 'ease-in-out',
            },
            { translate: `${n(deriva.x)}px ${n(deriva.y)}px`, rotate: `${n(giro * 1.15)}deg` },
          ],
          { duration: total },
        );
      }
    }
    animar(angie, [{ transform: 'scale(0.94, 1.1)' }, { transform: 'scale(1, 1)' }], {
      duration: T.abrir + T.dispersar,
      easing: 'ease-out',
    });
    await esperar(T.abrir);
    if (cerrado) return;
    // The burst marks the cut once the seams have opened: without it, coming apart looked like a
    // calm unpacking.
    const cx = centro.x - origen.left;
    const cy = centro.y - origen.top;
    onda(escena, cx, cy, 'rgba(255, 255, 255, 0.8)', caja.width * 1.6);
    chispas(escena, cx, cy, '#ffffff', 12);
    // The contact shadow is not a piece: left on, it stayed on the grass as a stain once she was
    // light.
    const sombra = angie.querySelector('.mv__sombra');
    if (sombra)
      animar(sombra, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
    await esperar(T.dispersar);
    if (cerrado) return;
    // La noche empieza a caer mientras las piezas flotan y sigue bajando mientras suben las luces.
    escena.classList.add('ini--noche');
    await esperar(T.flotar);
    if (cerrado) return;

    // Las luces van al sol: la luz de la escena sale de ahí y vuelve ahí.
    const sol = escena.querySelector<HTMLElement>('.ini__sol');
    const cajaSol = sol?.getBoundingClientRect();
    const destino = cajaSol
      ? {
          x: cajaSol.left + cajaSol.width / 2 - origen.left,
          y: cajaSol.top + cajaSol.height / 2 - origen.top,
        }
      : { x: escena.clientWidth / 2, y: -escena.clientHeight * 0.08 };
    // From the edges of the fan inwards, and the face last: she goes out smiling. A piece hanging
    // from another (the lamp in the hand) leaves no later than it, or it vanishes inside it.
    const afuera = (g: Grupo): number => Math.abs(Math.atan2(g.dx, -g.dy));
    const turnos = grupos.map((_, i) => i).sort((a, b) => afuera(grupos[b]) - afuera(grupos[a]));
    if (corazon) turnos.push(turnos.splice(turnos.indexOf(delCorazon), 1)[0]);
    const turnoDe = new Map(turnos.map((g, k) => [g, k]));
    const grupoDe = new Map(grupos.flatMap((g, i) => g.els.map((el) => [el as Element, i])));
    const subidas = grupos.map((g, i) => {
      const de = colgadaDe(g.els[0]);
      const padre = de ? grupoDe.get(de) : undefined;
      const turno = Math.min(turnoDe.get(i)!, padre === undefined ? Infinity : turnoDe.get(padre)!);
      const c = centroDe(g.els);
      const desde = { x: c.x - origen.left, y: c.y - origen.top };
      const retraso = turno * T.escalon;
      const color = COLORES_DE_LUZ[turno % COLORES_DE_LUZ.length];
      // La pieza se carga de luz y se condensa en un punto, y de ese punto nace la luz. Antes se
      // apagaba y al lado aparecía una estela ya hecha: se leían como dos cosas distintas.
      const brillo = `brightness(1.9) drop-shadow(0 0 30px ${color})`;
      for (const p of g.els)
        animar(
          p,
          [
            { opacity: 1, scale: '1', filter: 'brightness(1)', easing: 'ease-out' },
            {
              opacity: 1,
              scale: '1.12',
              filter: brillo,
              offset: T.cargar / (T.cargar + T.condensar),
              easing: 'ease-in',
            },
            { opacity: 0, scale: '0.08', filter: brillo },
          ],
          { duration: T.cargar + T.condensar, delay: retraso, fill: 'both' },
        );
      return subirLuz(desde, destino, color, retraso + T.cargar).then(() => {
        // Cada luz que llega lo hace latir: se ve que la recibe.
        if (sol && !cerrado)
          animar(sol, [{ scale: '1' }, { scale: '1.14' }, { scale: '1' }], {
            duration: T.absorber,
            easing: 'ease-out',
            fill: 'none',
          });
      });
    });
    await Promise.all(subidas);
    if (cerrado) return;

    // El negro final del prólogo entra detrás del destello: así no se ve un fundido, se ve la luz.
    escena.classList.add('ini--oscuro');
    const destello = crear('ini__destello');
    destello.style.left = `${destino.x}px`;
    destello.style.top = `${destino.y}px`;
    luces.appendChild(destello);
    if (sol) animar(sol, [{ opacity: 1 }, { opacity: 0 }], { duration: T.destello });
    await animar(
      destello,
      [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(0.2)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)', offset: 0.3 },
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
      ],
      { duration: T.destello, easing: 'ease-out' },
    );
  }

  /**
   * Una pieza hecha luz. Nace como un núcleo que se enciende donde se condensó la pieza, respira un
   * instante y recién ahí arranca: la estela crece con la velocidad, así que no existe antes del
   * viaje. Núcleo y estela van separados para que estirar la estela no aplaste el núcleo.
   */
  function subirLuz(
    desde: Punto,
    hasta: Punto,
    color: string,
    retraso: number,
    clase = '',
  ): Promise<void> {
    const luz = crear(`ini__luz ${clase}`.trim());
    const cola = crear('ini__cola');
    const nucleo = crear('ini__nucleo');
    luz.append(cola, nucleo);
    luz.style.setProperty('--luz', color);
    const e = estela(desde, hasta);
    luz.style.left = `${desde.x}px`;
    luz.style.top = `${desde.y}px`;
    luces!.appendChild(luz);
    const giro = `rotate(${e.angulo}deg)`;
    const total = T.nacer + T.subir;
    const nace = T.nacer / total;
    const acelera = 'cubic-bezier(0.5, 0, 0.7, 0.4)';
    // `both`: mientras espera su turno ya está en el primer cuadro (apagada). Con `forwards` se veía
    // entera, sin girar, como una raya colgando de la pieza antes de que la pieza se convirtiera.
    const tiempo: KeyframeAnimationOptions = { duration: total, delay: retraso, fill: 'both' };
    animar(
      nucleo,
      [
        { scale: '0', easing: 'ease-out' },
        { scale: '1.7', offset: nace * 0.45, easing: 'ease-in-out' },
        { scale: '1', offset: nace },
        { scale: '1' },
      ],
      tiempo,
    );
    animar(
      cola,
      [
        { scale: '1 0' },
        { scale: '1 0', offset: nace, easing: acelera },
        { scale: '1 1.3', offset: 0.92 },
        { scale: '1 0.3' },
      ],
      tiempo,
    );
    return animar(
      luz,
      [
        { opacity: 0, transform: `${giro} translateY(0)`, easing: 'ease-out' },
        { opacity: 1, transform: `${giro} translateY(0)`, offset: nace * 0.3 },
        { opacity: 1, transform: `${giro} translateY(-6px)`, offset: nace, easing: acelera },
        { opacity: 1, transform: `${giro} translateY(${-e.largo * 0.92}px)`, offset: 0.92 },
        { opacity: 0, transform: `${giro} translateY(${-e.largo}px)` },
      ],
      tiempo,
    );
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
      // Sin movimiento el llamado ya está a la vista: no hay animación que esperar.
      if (sinMovimiento()) listo = true;
      colina = tocarColina(() => sonido().salida());
    },
    despedir,
    dispose(): void {
      cerrado = true;
      cancelAnimationFrame(alba);
      despertarLoops(quietos);
      luzDeLaLlegada?.remove();
      colina?.apagar();
      musica?.apagar();
      fase?.apagar();
      radio?.apagar(0.2);
      soltarToque?.();
      escena.removeEventListener('pointerdown', alTocar);
      escena.removeEventListener('click', alClic);
      escena.removeEventListener('animationend', alLlegar);
      escena.removeEventListener('animationstart', alSalirUnaOnda);
      escena.removeEventListener('animationiteration', alSalirUnaOnda);
      escena.removeEventListener('click', frenarEntrada, true);
      window.removeEventListener('resize', alRedimensionar);
      animaciones.forEach((a) => a.cancel());
      animaciones.clear();
      luces?.replaceChildren();
    },
  };
}
