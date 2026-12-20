/**
 * Where everything is in every instant of the opening lore. Pure: the engine (`lore-inicial.ts`)
 * only copies these numbers into the SVG, so the film is tested without a browser.
 *
 * The film is one camera. It starts on the caret of a monitor, pulls back to the room, out through
 * the window to the building and on to the whole planet ("Powers of Ten"), tilts up after the warm
 * lights that flee, whips into the fleet, follows four ships to a dead planet and leaves them, turned
 * back home, exactly where the prologue's first frame has them. Three nested drawings make the pull
 * back possible (room inside a window, building on the planet): each one gets its own transform
 * computed here in doubles, so no SVG matrix ever holds a scale of thousands.
 */
import { anclajesDe, armarReloj } from '../prologo-guion';
import { FORMACION, exploradora, formacionAfuera, momentosDe } from '../prologo-escena';
import { azar } from '../../libs/azar';
import type { MomentosDelLore } from './lore-guion';

export interface Punto {
  readonly x: number;
  readonly y: number;
}

/** The prologue's `viewBox`: the lore ends on its first frame, so it shares its frame. */
export const ANCHO = 1600;
export const ALTO = 900;
export const CENTRO: Punto = { x: ANCHO / 2, y: ALTO / 2 };

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
/** 0 → 1 between `a` and `b`. */
export const tramo = (t: number, a: number, b: number): number => clamp01((t - a) / (b - a));
export const suave = (v: number): number => {
  const p = clamp01(v);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
};
export const sale = (v: number): number => 1 - Math.pow(1 - clamp01(v), 3);
export const entra = (v: number): number => Math.pow(clamp01(v), 2.2);
/** `back.out` from the skill: arrives, passes a little and settles. */
export const conRebote = (v: number, s = 1.8): number => {
  const p = clamp01(v) - 1;
  return 1 + (s + 1) * p * p * p + s * p * p;
};
const mezcla = (a: number, b: number, k: number): number => a + (b - a) * k;

/* ── the nested drawings of the pull back ─────────────────────────────────────────────────────── */

/** The room is seen through its window: its drawing fills that window in the building. */
export const VENTANA_EN_EL_EDIFICIO: Punto = { x: 720, y: 400 };
export const ESCALA_DEL_CUARTO = 0.1;
/** The building sits on a city of the planet's night side. */
export const CIUDAD_EN_EL_PLANETA: Punto = { x: 930, y: 352 };
export const ESCALA_DEL_EDIFICIO = 0.03;
export const PLANETA = { x: 800, y: 470, r: 340 } as const;
/** Where the building's (0, 0) lands on the planet. */
const EDIFICIO_EN_EL_PLANETA: Punto = {
  x: CIUDAD_EN_EL_PLANETA.x - ESCALA_DEL_EDIFICIO * CENTRO.x,
  y: CIUDAD_EN_EL_PLANETA.y - ESCALA_DEL_EDIFICIO * CENTRO.y,
};

/** The caret on the monitor, and the room's centre of interest, in room coordinates. */
export const CURSOR_EN_EL_CUARTO: Punto = { x: 906, y: 412 };
const MIRADA_AL_CUARTO: Punto = { x: 820, y: 470 };

export function delCuartoAlPlaneta(p: Punto): Punto {
  const k = ESCALA_DEL_EDIFICIO;
  return {
    x: EDIFICIO_EN_EL_PLANETA.x + k * (VENTANA_EN_EL_EDIFICIO.x + ESCALA_DEL_CUARTO * p.x),
    y: EDIFICIO_EN_EL_PLANETA.y + k * (VENTANA_EN_EL_EDIFICIO.y + ESCALA_DEL_CUARTO * p.y),
  };
}

/** A camera on the planet's drawing: screen = centre + s · (point − focus). */
export interface Camara {
  readonly s: number;
  readonly x: number;
  readonly y: number;
}

/** A uniform scale plus a translation: what each nested drawing gets as its `transform`. */
export interface Matriz {
  readonly s: number;
  readonly tx: number;
  readonly ty: number;
}

/** The transform of each drawing for a camera on the planet. */
export function matricesDe(c: Camara): {
  readonly planeta: Matriz;
  readonly edificio: Matriz;
  readonly cuarto: Matriz;
} {
  const planeta = { s: c.s, tx: CENTRO.x - c.s * c.x, ty: CENTRO.y - c.s * c.y };
  const ke = ESCALA_DEL_EDIFICIO;
  const edificio = {
    s: c.s * ke,
    tx: CENTRO.x + c.s * (EDIFICIO_EN_EL_PLANETA.x - c.x),
    ty: CENTRO.y + c.s * (EDIFICIO_EN_EL_PLANETA.y - c.y),
  };
  const kc = ke * ESCALA_DEL_CUARTO;
  const cuarto = {
    s: c.s * kc,
    tx: edificio.tx + edificio.s * VENTANA_EN_EL_EDIFICIO.x,
    ty: edificio.ty + edificio.s * VENTANA_EN_EL_EDIFICIO.y,
  };
  return { planeta, edificio, cuarto };
}

/** A camera that frames the building at `s` (1 = its drawing fills the frame) looking at `p`. */
function enElEdificio(s: number, p: Punto): Camara {
  const k = ESCALA_DEL_EDIFICIO;
  return { s: s / k, x: EDIFICIO_EN_EL_PLANETA.x + k * p.x, y: EDIFICIO_EN_EL_PLANETA.y + k * p.y };
}

/** A camera that frames the room at `s` (1 = the room fills the frame) looking at `p`. */
function enElCuarto(s: number, p: Punto): Camara {
  const k = ESCALA_DEL_EDIFICIO * ESCALA_DEL_CUARTO;
  const f = delCuartoAlPlaneta(p);
  return { s: s / k, x: f.x, y: f.y };
}

/**
 * A pull back (or push in) between two cameras, `u` from 0 to 1. The scale travels in logarithms, so
 * every doubling takes the same time; the focus moves by `1/s`, so the point the camera leaves stays
 * put on screen while it is still big and only drifts once it is small.
 */
export function viaje(a: Camara, b: Camara, u: number): Camara {
  const k = clamp01(u);
  const s = Math.exp(mezcla(Math.log(a.s), Math.log(b.s), k));
  const w = a.s === b.s ? k : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
  return { s, x: mezcla(a.x, b.x, w), y: mezcla(a.y, b.y, w) };
}

const SOBRE_EL_CURSOR = 5;
const EN_EL_CUARTO = 1.02;
const ACERCADO = 1.1;
/**
 * Close on the AI: its face a fifth of the frame's height or more (lecciones L6), with the caret and
 * its grey suggestion in the same shot, so the Tab and the smile it gets are seen together.
 */
export const CERCA_DE_LA_IA = 3.9;
const MIRADA_A_LA_IA: Punto = { x: 1000, y: 458 };
/** The AI's face, in the room's drawing (`dibujarCuarto`): its box is this tall. */
export const ALTO_DE_LA_CARA_DE_LA_IA = 48;
const PLANETA_ENTERO: Camara = { s: 1, x: PLANETA.x, y: PLANETA.y };
/**
 * "Primero fue una ventana": the programmer's window and no other (Damian, 2026-12-20: «debería de
 * estar la ventana en pantalla solo»), above the subtitles. Its neighbours are out of the frame even
 * on an ultrawide screen: that is what `REJA_DEL_EDIFICIO` is spaced for.
 */
const UNA_VENTANA: Camara = enElEdificio(5.5, {
  x: VENTANA_EN_EL_EDIFICIO.x + (ANCHO * ESCALA_DEL_CUARTO) / 2,
  y: VENTANA_EN_EL_EDIFICIO.y + (ALTO * ESCALA_DEL_CUARTO) / 2 + 14,
});
/** "Luego, la ciudad": the building among the others, the street above the subtitles. */
const LA_CIUDAD: Camara = enElEdificio(0.3, { x: 800, y: 420 });
/** How long the pull back from the window takes: the city is there as the narrator names it. */
export const HASTA_LA_CIUDAD_MS = 1150;
/** Up and to the left, after the lights: where the fleet waits. */
const ARRIBA: Camara = { s: 0.82, x: 520, y: -330 };
/** Where the lights go once they leave the frame. */
export const RUMBO_DE_LAS_CHISPAS: Punto = { x: 120, y: -1250 };

/** The camera from the caret to the whip into the fleet. */
export function camaraDeLaTierra(t: number, M: MomentosDelLore): Camara {
  const cursor = enElCuarto(SOBRE_EL_CURSOR, CURSOR_EN_EL_CUARTO);
  const cuarto = enElCuarto(EN_EL_CUARTO, MIRADA_AL_CUARTO);
  const acercado = enElCuarto(ACERCADO, MIRADA_AL_CUARTO);
  if (t < M.cursor)
    return viaje(cursor, enElCuarto(SOBRE_EL_CURSOR * 1.04, CURSOR_EN_EL_CUARTO), t / M.cursor);
  if (t < M.cuarto)
    return viaje(
      enElCuarto(SOBRE_EL_CURSOR * 1.04, CURSOR_EN_EL_CUARTO),
      cuarto,
      suave(tramo(t, M.cursor, M.cuarto)),
    );
  if (t < M.escapa) {
    const enElCuartoAbierto = viaje(cuarto, acercado, sale(tramo(t, M.cuarto, M.escapa)));
    // In to the face for the suggestion, the smile and the cut; out to the empty chair, back on
    // the wide shot before the camera leaves through the window.
    const cerca = enElCuarto(
      CERCA_DE_LA_IA * (1 + 0.04 * tramo(t, M.espera, M.abre)),
      MIRADA_A_LA_IA,
    );
    const k = suave(tramo(t, M.acerca, M.espera)) * (1 - suave(tramo(t, M.abre, M.escapa - 300)));
    return viaje(enElCuartoAbierto, cerca, k);
  }
  // Out through the window, and it stops in front of it, alone, drifting back.
  const ventana = viaje(
    UNA_VENTANA,
    { ...UNA_VENTANA, s: UNA_VENTANA.s * 0.94 },
    tramo(t, M.fachada, M.ciudad),
  );
  if (t < M.fachada) return viaje(acercado, UNA_VENTANA, suave(tramo(t, M.escapa, M.fachada)));
  if (t < M.ciudad) return ventana;
  // Back to the city, where it stays, barely drifting, until the next line takes it further.
  const llega = M.ciudad + HASTA_LA_CIUDAD_MS;
  const ciudad = viaje(
    LA_CIUDAD,
    { ...LA_CIUDAD, s: LA_CIUDAD.s * 0.9 },
    tramo(t, llega, M.seAleja),
  );
  if (t < llega) return viaje(ventana, LA_CIUDAD, suave(tramo(t, M.ciudad, llega)));
  if (t < M.seAleja) return ciudad;
  if (t < M.planeta) return viaje(ciudad, PLANETA_ENTERO, suave(tramo(t, M.seAleja, M.planeta)));
  const u = suave(tramo(t, M.planeta + 250, M.latigo - 200));
  const sube = viaje(PLANETA_ENTERO, ARRIBA, u);
  // The whip: the last stretch accelerates up and away, and everything turns into streaks.
  const latigo = entra(tramo(t, M.latigo - 550, M.latigo));
  return { s: sube.s, x: sube.x - latigo * 900, y: sube.y - latigo * 1400 };
}

/**
 * How visible each nested drawing is, by its size on screen: a drawing smaller than a few pixels
 * is hidden, and the building gives way to the city lights while it is still a patch.
 */
export function visibilidadDeNiveles(c: Camara): {
  readonly cuarto: number;
  readonly edificio: number;
  readonly ciudades: number;
  /** The planet's own drawing; at the closest it is only night under the building. */
  readonly planeta: boolean;
} {
  const m = matricesDe(c);
  const cuarto = m.cuarto.s * ANCHO;
  const edificio = m.edificio.s * ANCHO;
  return {
    // From the city his window is one more, cold like the others (`dibujarEdificio`): the whole room
    // drawn in its 48 px cost frames and read as a dark hole.
    cuarto: clamp01((cuarto - 52) / 60),
    // The skyline holds at 430 px and lets go as the camera leaves it, before the planet's seas
    // show behind its towers.
    edificio: clamp01((edificio - 150) / 190),
    ciudades: clamp01((300 - edificio) / 180),
    // Nor while the city's night covers it whole: nobody sees it, and drawing it cost frames.
    planeta: c.s < 40 && edificio < 340,
  };
}

/* ── the planet ───────────────────────────────────────────────────────────────────────────────── */

export interface Ciudad {
  readonly x: number;
  readonly y: number;
  /** 0 → 1: how soon the cold reaches it, from the programmer's city outwards. */
  readonly frio: number;
  /** The warm ones left: they lift off. */
  readonly sobrevive: boolean;
  /** When it lifts off, after `despegan`, in ms. */
  readonly demora: number;
  /** How long its flight lasts. */
  readonly vuelo: number;
  /** Where in the stream it ends, around `RUMBO_DE_LAS_CHISPAS`. */
  readonly destino: Punto;
}

/**
 * The city lights, on the planet's night side: clusters around a few centres, one of them the city
 * of the programmer's building. Seeded, so the planet is the same in every visit.
 */
export function ciudadesDelPlaneta(): readonly Ciudad[] {
  const centros: Punto[] = [CIUDAD_EN_EL_PLANETA];
  for (let k = 0; centros.length < 17; k++) {
    const a = -1.15 + azar(k + 700) * 2.5;
    const d = 0.2 + azar(k + 740) * 0.72;
    centros.push({
      x: PLANETA.x + Math.cos(a) * d * PLANETA.r,
      y: PLANETA.y + Math.sin(a) * d * PLANETA.r,
    });
  }
  const ciudades: Ciudad[] = [];
  let k = 0;
  for (const c of centros) {
    const cuantas = c === CIUDAD_EN_EL_PLANETA ? 34 : 18 + Math.floor(azar(k + 800) * 16);
    for (let j = 0; j < cuantas; j++, k++) {
      const a = azar(k * 3 + 11) * Math.PI * 2;
      const d = Math.pow(azar(k * 3 + 12), 0.7) * (c === CIUDAD_EN_EL_PLANETA ? 26 : 44);
      const x = c.x + Math.cos(a) * d;
      const y = c.y + Math.sin(a) * d * 0.8;
      if (Math.hypot(x - PLANETA.x, y - PLANETA.y) > PLANETA.r * 0.94) continue;
      const lejos = Math.hypot(x - CIUDAD_EN_EL_PLANETA.x, y - CIUDAD_EN_EL_PLANETA.y);
      const sobrevive = azar(k * 5 + 13) < 0.34 && lejos > 30;
      ciudades.push({
        x,
        y,
        frio: clamp01(lejos / (PLANETA.r * 1.5) + (azar(k * 5 + 14) - 0.5) * 0.12),
        sobrevive,
        demora:
          azar(k * 5 + 15) * 1500 + clamp01((x - PLANETA.x + PLANETA.r) / (2 * PLANETA.r)) * 500,
        vuelo: 1700 + azar(k * 5 + 16) * 900,
        destino: {
          x: RUMBO_DE_LAS_CHISPAS.x + (azar(k * 5 + 17) - 0.5) * 520,
          y: RUMBO_DE_LAS_CHISPAS.y + (azar(k * 5 + 18) - 0.5) * 260,
        },
      });
    }
  }
  return ciudades;
}

/** The cold wave over the planet: when it starts and how long it takes to cover it. */
export function frioDelPlaneta(t: number, M: MomentosDelLore): number {
  // From the programmer's city outwards: it starts as the camera leaves it.
  return tramo(t, M.seAleja, M.planeta + 200);
}

/** The cold grid drawing itself over the planet, 0 → 1. */
export function grillaDelPlaneta(t: number, M: MomentosDelLore): number {
  return suave(tramo(t, M.planeta - 2400, M.planeta + 500));
}

/** Whether a city has gone cold at `t`: the wave passes it, and the survivors stay warm. */
export function ciudadFria(c: Ciudad, t: number, M: MomentosDelLore): boolean {
  return !c.sobrevive && frioDelPlaneta(t, M) >= c.frio;
}

export interface Chispa {
  readonly x: number;
  readonly y: number;
  /** Where it was a moment ago: the trail goes from there. */
  readonly antes: Punto;
  readonly opacidad: number;
}

function puntoDeChispa(c: Ciudad, u: number): Punto {
  // Out of the planet first (along its normal), then bent toward the fleet: a quadratic curve.
  const nx = c.x - PLANETA.x,
    ny = c.y - PLANETA.y;
  const d = Math.hypot(nx, ny) || 1;
  const control = { x: c.x + (nx / d) * 220 - 80, y: c.y + (ny / d) * 220 - 260 };
  const k = entra(u);
  const a = 1 - k;
  return {
    x: a * a * c.x + 2 * a * k * control.x + k * k * c.destino.x,
    y: a * a * c.y + 2 * a * k * control.y + k * k * c.destino.y,
  };
}

/** A surviving light in flight, or `null` while it is still on the ground or already gone. */
export function chispaDe(c: Ciudad, t: number, M: MomentosDelLore): Chispa | null {
  if (!c.sobrevive) return null;
  const k = ritmoDelDespegue(M);
  const u = (t - M.despegan - c.demora * k) / (c.vuelo * k);
  if (u <= 0 || u >= 1) return null;
  return {
    ...puntoDeChispa(c, u),
    antes: puntoDeChispa(c, Math.max(0, u - 0.07)),
    opacidad: clamp01(u * 8) * clamp01((1 - u) * 5),
  };
}

/**
 * The lift-off is timed for a shot of about 3.7 s; with the narrator's voice the shot lasts what the
 * line lasts, and the lights spread over it instead of leaving an empty sky before the whip.
 */
export function ritmoDelDespegue(M: MomentosDelLore): number {
  return Math.max(1, (M.latigo - M.despegan) / 3700);
}

/** Before lifting off, a warm light swells: the gesture of someone getting up. */
export function latidoAntesDeDespegar(c: Ciudad, t: number, M: MomentosDelLore): number {
  if (!c.sobrevive) return 0;
  const despega = M.despegan + c.demora * ritmoDelDespegue(M);
  const u = tramo(t, despega - 420, despega);
  return Math.sin(Math.PI * u);
}

/* ── the building ─────────────────────────────────────────────────────────────────────────────── */

export interface VentanaDelEdificio {
  readonly x: number;
  readonly y: number;
  readonly encendida: boolean;
  /** 0 → 1: when the cold reaches it, from the programmer's window outwards. */
  readonly frio: number;
  /** A small life behind it: a plant, a cat, a TV, nothing. */
  readonly detalle: 'planta' | 'gato' | 'tele' | 'cortina' | null;
}

/** The grid of the building: how far apart its windows are, and how many to each side of his. */
export const REJA_DEL_EDIFICIO = { paso: { x: 300, y: 150 }, columnas: 2, filas: 4 } as const;

export const VENTANA = {
  ancho: ANCHO * ESCALA_DEL_CUARTO,
  alto: ALTO * ESCALA_DEL_CUARTO,
} as const;

/** The facade around the programmer's window: a grid, the programmer's window at (0, 0). */
export function ventanasDelEdificio(): readonly VentanaDelEdificio[] {
  const v: VentanaDelEdificio[] = [];
  const detalles = ['planta', 'gato', 'tele', 'cortina', null, null, null] as const;
  const { paso, columnas, filas } = REJA_DEL_EDIFICIO;
  for (let fila = -filas; fila <= filas; fila++) {
    for (let col = -columnas; col <= columnas; col++) {
      if (fila === 0 && col === 0) continue;
      const k = (fila + 4) * 7 + col + 3;
      v.push({
        x: VENTANA_EN_EL_EDIFICIO.x + col * paso.x,
        y: VENTANA_EN_EL_EDIFICIO.y + fila * paso.y,
        encendida: azar(k + 900) < 0.74,
        frio: clamp01(Math.hypot(col, fila) / 5 + (azar(k + 950) - 0.5) * 0.25),
        detalle: detalles[Math.floor(azar(k + 990) * detalles.length)],
      });
    }
  }
  return v;
}

/** The cold light of the first window, spilling out on the wall, 0 → 1. */
export function frioDeLaVentana(t: number, M: MomentosDelLore): number {
  return suave(tramo(t, M.fachada - 200, M.fachada + 900));
}

/**
 * The cold over the building's windows, 0 → 1, from the programmer's outwards: it starts as the
 * camera opens from his, so each one is seen going cold.
 */
export function frioDelEdificio(t: number, M: MomentosDelLore): number {
  return tramo(t, M.ciudad + 250, M.ciudad + 1500);
}

/** The cold over the rest of the city, 0 → 1, following the building's. */
export function frioDeLaCiudad(t: number, M: MomentosDelLore): number {
  return tramo(t, M.ciudad + 800, M.seAleja + 500);
}

/** When a window whose cold threshold is `frio` goes cold: the inverse of `frioDelEdificio`. */
export function cuandoSeEnfria(frio: number, M: MomentosDelLore): number {
  return M.ciudad + 250 + frio * 1250;
}

/* ── the room ─────────────────────────────────────────────────────────────────────────────────── */

/** The empty chair keeps turning a little, the way a chair does when someone just got up. */
export function giroDeLaSilla(t: number, M: MomentosDelLore): number {
  const u = t - M.vacia;
  if (u < 0) return 0;
  // It still turns when the camera opens from the AI's face onto it.
  return Math.exp(-u / 1500) * Math.cos(u / 260) * 0.9;
}

/** How far the self-writing code has scrolled, in room units. */
export function codigoSolo(t: number, M: MomentosDelLore): number {
  const u = t - M.vacia;
  return u < 0 ? 0 : u * 0.16 + Math.pow(u / 1000, 2) * 30;
}

/* ── the skills the programmers taught ───────────────────────────────────────────────────────── */

/**
 * The Angular agent skills (angular.dev/ai/agent-skills), as cards that fly from the keyboard into
 * the AI while the narrator says the programmers taught it: first the two skills, slow enough to
 * read, then the topics they cover, then thousands of blank ones.
 */
export const SKILLS_DE_ANGULAR = ['angular-developer', 'angular-new-app'] as const;
export const URL_DE_LAS_SKILLS = 'angular.dev/ai/agent-skills';
export const TEMAS_DE_LAS_SKILLS = [
  'signals',
  'linkedSignal',
  'resource',
  'forms',
  'DI',
  'routing',
  'SSR',
  'ARIA',
  'animations',
  'styling',
  'testing',
  'CLI',
] as const;
/** The blank cards of the flurry: "miles", drawn as many as read as many. */
export const FICHAS_SIN_NOMBRE = 54;

/** Where the cards leave from (the keyboard) and where they go in (the AI's face), in the room. */
export const DESDE_EL_TECLADO: Punto = { x: 840, y: 662 };
export const HACIA_LA_IA: Punto = { x: 1062, y: 484 };

export type TipoDeFicha = 'skill' | 'tema' | 'blanca';

export interface FichaEnVuelo {
  readonly x: number;
  readonly y: number;
  readonly escala: number;
  readonly opacidad: number;
  readonly giro: number;
}

/** When card `k` of its kind leaves, and how long it flies. */
function horarioDeFicha(
  tipo: TipoDeFicha,
  k: number,
  M: MomentosDelLore,
): { sale: number; dura: number } {
  if (tipo === 'skill') return { sale: M.ensenan + k * 1250, dura: 1900 };
  // All of them are in before the camera closes on the AI (`acerca`): up close, a card in flight
  // would be as big as its face and cover it.
  if (tipo === 'tema') return { sale: M.skills - 300 + k * 110, dura: 1000 };
  return { sale: M.skills + 200 + azar(k + 2500) * 1300, dura: 650 + azar(k + 2600) * 350 };
}

/** A card in flight, or `null` before it leaves and after the AI swallowed it. */
export function fichaEnVuelo(
  tipo: TipoDeFicha,
  k: number,
  t: number,
  M: MomentosDelLore,
): FichaEnVuelo | null {
  const { sale: s0, dura } = horarioDeFicha(tipo, k, M);
  const u = (t - s0) / dura;
  if (u <= 0 || u >= 1) return null;
  // Out of the keyboard and up, in an arc that leans a little differently each time.
  const lado = (azar(k * 7 + (tipo === 'tema' ? 31 : tipo === 'blanca' ? 57 : 3)) - 0.5) * 2;
  const alto = tipo === 'skill' ? 260 : 180 + Math.abs(lado) * 90;
  const control = {
    x: (DESDE_EL_TECLADO.x + HACIA_LA_IA.x) / 2 + lado * 160 - (tipo === 'skill' ? 120 : 0),
    y: Math.min(DESDE_EL_TECLADO.y, HACIA_LA_IA.y) - alto,
  };
  const k2 = suave(u);
  const a = 1 - k2;
  const x = a * a * DESDE_EL_TECLADO.x + 2 * a * k2 * control.x + k2 * k2 * HACIA_LA_IA.x;
  const y = a * a * DESDE_EL_TECLADO.y + 2 * a * k2 * control.y + k2 * k2 * HACIA_LA_IA.y;
  const tam = tipo === 'skill' ? 1 : tipo === 'tema' ? 0.8 : 0.42;
  // Pops out, holds while it reads, and shrinks into the AI.
  const escala = tam * conRebote(tramo(u, 0, 0.22), 1.6) * (1 - 0.85 * entra(tramo(u, 0.7, 1)));
  return {
    x,
    y,
    escala,
    opacidad: clamp01(u * 12) * clamp01((1 - u) * 8),
    giro: lado * 14 * (1 - u),
  };
}

/** How much the AI has learned, 0 → 1: its glow grows with every card it takes in. */
export function loQueAprendio(t: number, M: MomentosDelLore): number {
  return suave(tramo(t, M.ensenan + 1500, M.skills + 2600));
}

/* ── the fleet and the route ──────────────────────────────────────────────────────────────────── */

/** The ark's hangar, in the fleet's drawing: the four ships come out of here. */
export const HANGAR: Punto = { x: -690, y: 486 };
/** Where the four stop, in front of the dead planet. */
export const PARADA = -4320;
export const PLANETA_MUERTO = { x: PARADA - 700, y: 470, r: 430 } as const;
/**
 * The two planets they pass on the way, each crossed out as they go by. Further back than the ships
 * (`PARALAJE_DE_PASO`), so they slide by slower.
 */
export const PLANETAS_DE_PASO = [
  { x: -1000, y: 215, r: 96, tipo: 'lava' },
  { x: -1880, y: 705, r: 82, tipo: 'hielo' },
] as const;
export const PARALAJE_DE_PASO = 0.6;

/** Where a layer with parallax `p` puts a point of the fleet's drawing, on screen. */
export function enPantalla(x: number, fx: number, p = 1): number {
  return x + CENTRO.x - fx * p;
}

/**
 * A passing planet is struck out once the ships have gone by it, 0 → 1. They fly left, so the
 * planet comes in from the left and is behind them once it is to the right of the formation.
 */
export function cruzDePaso(x: number, fx: number): number {
  return tramo(enPantalla(x, fx, PARALAJE_DE_PASO), 900, 1180);
}

/** The house they picture on it as they come near, 0 → 1, before it is struck out. */
export function casaDePaso(x: number, fx: number): number {
  return tramo(enPantalla(x, fx, PARALAJE_DE_PASO), 480, 840);
}

/** How much the camera pans past the stop once they turn back home. */
const VUELTA_DE_CAMARA = 2000;

function anclaDeLaFormacion(t: number, M: MomentosDelLore): number {
  const desde = M.hangar + 450;
  const hasta = M.muerto + 700;
  const u = tramo(t, desde, hasta);
  // Accelerates out of the hangar and brakes in front of the planet.
  const k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2.6) / 2;
  return mezcla(HANGAR.x - 120, PARADA, k);
}

/** The camera on the fleet and the route: only its horizontal position, in the fleet's drawing. */
export function camaraDeLaRuta(t: number, M: MomentosDelLore): number {
  const panoramica = mezcla(1900, -260, suave(tramo(t, M.flota - 200, M.hangar + 350)));
  if (t < M.hangar) return panoramica;
  // Follows the formation, then runs ahead to show what they are braking for.
  const sigue = anclaDeLaFormacion(t, M) + 100;
  const toma = suave(tramo(t, M.hangar, M.hangar + 900));
  const adelanta = suave(tramo(t, M.muerto - 900, M.muerto + 700)) * -300;
  const vuelve = suave(tramo(t, M.vuelta + 250, M.fin)) * VUELTA_DE_CAMARA;
  return mezcla(panoramica, sigue, toma) + adelanta + vuelve;
}

export interface NaveEnLaRuta {
  readonly x: number;
  readonly y: number;
  /** −1 looks left, 1 looks right; in between, the turn (passes through 0). */
  readonly mira: number;
  readonly escala: number;
  readonly opacidad: number;
  /** Degrees: the explorer's loop on the way out. */
  readonly giro: number;
  readonly llama: number;
  /** In front of the dead planet: antenna and brows down. */
  readonly triste: number;
}

/** The order they come out of the hangar: the explorer first, always in a hurry. */
const ORDEN_DE_SALIDA = [1, 2, 3, 0] as const;
/** The order they turn back: she turns first, the others after. */
const ORDEN_DE_VUELTA = [1, 2, 3, 0] as const;
/** Formation on the way out (looking left): she leads, the captain behind, A and B at the back. */
const HUECO_DE_IDA: readonly Punto[] = [
  { x: 170, y: 20 },
  { x: 340, y: -80 },
  { x: 340, y: 110 },
  { x: 0, y: -60 },
];
const Y_DE_LA_RUTA = 450;

/**
 * Where the prologue's first frame has each ship (0 captain, 1 A, 2 B, 3 explorer), in screen
 * units: the lore must end exactly there, so the cut into "Al fin es hora de volver a casa." does
 * not show.
 */
export function posicionesDelPrologo(): readonly Punto[] {
  const reloj = armarReloj();
  const T = anclajesDe(reloj);
  const f = formacionAfuera(0, T);
  const escolta = FORMACION.map((fo, i) => ({
    x: f.x + fo.dx * f.s,
    y: f.y + fo.dy * f.s + Math.sin(i * 1.7) * 5 * f.s,
  }));
  const e = exploradora(0, T, momentosDe(reloj));
  return [...escolta, { x: e.x, y: e.y + Math.sin(3 * 1.7) * 5 }];
}

/** The ships' size in the prologue (`pintarNave`): the lore uses the same. */
export const ESCALA_DE_NAVE = 0.86;

export function naveEnLaRuta(
  i: number,
  t: number,
  M: MomentosDelLore,
  alFinal: readonly Punto[] = posicionesDelPrologo(),
): NaveEnLaRuta {
  const sale0 = M.hangar + ORDEN_DE_SALIDA[i] * 170 - 300;
  const asoma = tramo(t, sale0, sale0 + 520);
  const ancla = anclaDeLaFormacion(t, M);
  const hueco = HUECO_DE_IDA[i];
  const enFormacion = { x: ancla + hueco.x, y: Y_DE_LA_RUTA + hueco.y };
  const r = conRebote(asoma, 1.4);
  let x = mezcla(HANGAR.x + 30, enFormacion.x, r);
  let y = mezcla(HANGAR.y, enFormacion.y, r);
  let giro = 0;
  // The explorer comes out with a loop: she cannot wait for the others.
  if (i === 3) {
    const rizo = tramo(t, sale0 + 380, sale0 + 1250);
    if (rizo > 0 && rizo < 1) {
      x += -Math.sin(rizo * Math.PI * 2) * 70;
      y += -(1 - Math.cos(rizo * Math.PI * 2)) * 58;
      giro = rizo * 360;
    }
  }
  const velocidad = Math.abs(anclaDeLaFormacion(t + 40, M) - ancla) / 40;
  // Idling in front of the planet, the flame shrinks: they stopped wanting to go anywhere.
  let llama = 0.18 + clamp01(velocidad * 1.1);
  let mira = -1;
  // They turn home still sad: it is the captain's line, already in the prologue, that lifts it
  // (`tristezaDelRegreso`). Lifted here, the cut would come after the feeling was gone.
  // And it comes with the strike: until then the house was there, sketched on the planet.
  const triste = tramo(t, M.cruz + 60, M.cruz + 480);

  // Home: each one turns (the explorer first) and flies to where the prologue opens.
  const vuelta0 = M.vuelta + ORDEN_DE_VUELTA[i] * 190;
  const gira = tramo(t, vuelta0, vuelta0 + 320);
  if (gira > 0) {
    mira = -Math.cos(Math.PI * gira);
    const fin = alFinal[i];
    const camaraFinal = camaraDeLaRuta(M.fin, M);
    const meta = { x: camaraFinal + fin.x - CENTRO.x, y: fin.y };
    const parte = { x, y };
    const viajeA = suave(tramo(t, vuelta0 + 180, M.fin));
    x = mezcla(parte.x, meta.x, viajeA);
    y = mezcla(parte.y, meta.y, viajeA);
    llama = gira < 1 ? 0.3 : 0.7 + Math.sin(Math.PI * viajeA) * 0.6;
  }
  return {
    x,
    y,
    mira,
    escala: ESCALA_DE_NAVE * mezcla(0.32, 1, sale(asoma)),
    opacidad: clamp01(asoma * 4),
    giro,
    llama: asoma > 0 ? llama : 0,
    triste,
  };
}

/** The house they picture on the dead planet, 0 → 1, in the silence before the last line. */
export function casaDelPlanetaMuerto(t: number, M: MomentosDelLore): number {
  return tramo(t, M.muerto + 350, M.cruz - 300);
}

/** It is struck out, 0 → 1: two strokes, and the house breaks. */
export function cruzDelPlanetaMuerto(t: number, M: MomentosDelLore): number {
  return tramo(t, M.cruz, M.cruz + 900);
}

/** The far fleet, home, appears as they turn toward it. */
export function casaALaVista(t: number, M: MomentosDelLore): number {
  return suave(tramo(t, M.vuelta + 300, M.fin - 300));
}

/** When the light of the ark's window `k` arrives, at the start of the fleet shot. */
export function llegadaALaVentana(k: number, M: MomentosDelLore): number {
  return M.flota + 150 + azar(k + 1200) * 1500;
}

/** The ark's windows light up as the sparks arrive. */
export function luzDeVentanaDelArca(k: number, t: number, M: MomentosDelLore): number {
  const llega = llegadaALaVentana(k, M);
  return tramo(t, llega, llega + 160);
}

/** How far a light still is from its window, 1 → 0 over its last stretch; `null` outside it. */
export function vueloHaciaLaVentana(k: number, t: number, M: MomentosDelLore): number | null {
  const llega = llegadaALaVentana(k, M);
  if (t < llega - 520 || t >= llega) return null;
  return 1 - sale(tramo(t, llega - 520, llega));
}

/* ── reduced motion and the frame ─────────────────────────────────────────────────────────────── */

/**
 * With reduced motion the film does not travel: each line shows one still frame of its shot, and
 * the last one is already the prologue's first frame, so the cut stays clean.
 */
export function instanteQuieto(t: number, M: MomentosDelLore): number {
  // The cards leave a moment after their line starts: the frame changes with the line.
  if (t < M.ensenan - 400) return M.cuarto + 600;
  if (t < M.skills) return M.ensenan + 900;
  if (t < M.acepta) return M.espera;
  if (t < M.vacia) return M.acepta + 500;
  // The empty chair, once the camera has opened from the face to show it.
  if (t < M.escapa) return M.escapa - 300;
  // The one window, already cold; then the city, going cold; then the planet.
  if (t < M.ciudad) return M.ciudad - 100;
  if (t < M.seAleja) return M.ciudad + 1700;
  if (t < M.despegan) return M.planeta - 60;
  if (t < M.flota) return M.despegan + 1500;
  if (t < M.hangar) return M.flota + 2000;
  if (t < M.muerto) return M.hangar + 2100;
  if (t < M.vuelta) return M.cruz + 1000;
  return M.fin;
}

/**
 * Extra zoom for screens narrower than 16:9. The scene is drawn past its `viewBox`, so a wider
 * screen sees more sky; a narrow one would see the 16:9 frame as a strip, and there the camera
 * closes in on the centre instead.
 */
export function encuadreDelLore(aspecto: number): number {
  return Math.min(1.5, Math.max(1, ANCHO / ALTO / aspecto));
}

/* ── the light the film is born from ──────────────────────────────────────────────────────────── */

/** A light in the film's own drawing: its centre, radius and brightness. */
export interface LuzDelNacimiento {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly opacidad: number;
}

/** With no hill before it (development), the flash covers the screen from the cursor itself. */
export const NACIMIENTO_SIN_COLINA: LuzDelNacimiento = {
  x: CENTRO.x,
  y: CENTRO.y,
  r: 1430,
  opacidad: 0.95,
};

/** How long the light takes to become the cursor. */
export const NACE_MS = 750;

/**
 * The film's first light at `t`: it starts as the light the hill left (`desde`) and goes into the
 * cursor, shrinking and fading on the way. `velo` is the night over the room, lifting as the light
 * arrives: the room is born from the light. Without it, the room was cut in around a light that
 * did not cover it, and before that the light was a second flash that filled the screen flat.
 */
export function luzQueNace(
  t: number,
  desde: LuzDelNacimiento,
): LuzDelNacimiento & { velo: number } {
  const v = tramo(t, 0, NACE_MS);
  const queda = 1 - v;
  const va = suave(v);
  return {
    x: mezcla(desde.x, CENTRO.x, va),
    y: mezcla(desde.y, CENTRO.y, va),
    r: 30 + (desde.r - 30) * queda * queda,
    opacidad: desde.opacidad * Math.pow(queda, 1.5),
    velo: 1 - suave(tramo(t, NACE_MS * 0.2, NACE_MS)),
  };
}
