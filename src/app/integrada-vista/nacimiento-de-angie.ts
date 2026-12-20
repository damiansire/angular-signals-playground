/**
 * Angie's birth in the prologue: the light that left the hill, backwards. The two atoms come undone
 * into threads, the threads braid into the same three ribbons, the braid closes to a point at the
 * collision and her body comes back out of the light, face first, until her lamp lights up. Pure:
 * `t` is always milliseconds from the collision, negative before it.
 */
import {
  COLORES_DE_HAZ,
  cuerpoQueSeDisuelve,
  hacesDeLuz,
  mezcla,
  puntoDeHaz,
  suave,
  tramo,
  type CuerpoQueSeDisuelve,
  type EjeDeLuz,
  type HacesDeLuz,
  type Punto,
} from './haces-de-luz';

/** The atoms start to come undone as they start to approach each other. */
export const DESTEJE_MS = 1400;
/** The braid is whole and starts going down into the point. */
const ENTRA_MS = 620;
/** Her body, from the first light of her face to solid pink. */
export const CUERPO_MS = 1100;
/** The lamp lights up once she is whole, and its light is the wave that pushes the ships. */
export const LAMPARA_MS = 940;
/** She opens her eyes, just before the crew speaks again. */
export const OJOS_MS = 1250;

/** Where the dissolution has already left nothing of her: the birth starts there and goes to 0. */
const SIN_CUERPO = 0.68;

/** Her body `t` ms after the collision. Whole and with her own light from `OJOS_MS` on. */
export function cuerpoQueNace(t: number): CuerpoQueSeDisuelve {
  const c = cuerpoQueSeDisuelve(SIN_CUERPO * (1 - tramo(t, 0, CUERPO_MS)));
  return {
    ...c,
    // Her face is what comes back first: with the wisps ahead of it, it opened on a ring of flames.
    mechonesVisibles: c.mechonesVisibles * suave(tramo(t, 60, 300)),
    // In the dissolution the lamp gives its light early; here it is the last thing to come back.
    lampara: 1 - suave(tramo(t, LAMPARA_MS - 90, LAMPARA_MS + 160)),
  };
}

/**
 * The three ribbons before the collision: formed while the threads arrive, then down into the
 * point as they rose out of her on the hill. `alcance` is her width.
 */
export function hacesQueLlegan(t: number, alcance: number): HacesDeLuz {
  // 0.8 is the braid risen over her and 0.5 the instant it was born at her center.
  // Smaller than on the hill: there the sky goes on above, here the braid went out of the screen.
  const tam = alcance * 0.84;
  const h = hacesDeLuz(0.8 - 0.3 * tramo(t, -ENTRA_MS, 0), tam, tam * 1.6);
  const gira = tramo(t, -DESTEJE_MS, 0);
  return {
    ...h,
    // Faster as it closes: it is what makes it read as gathering and not as falling.
    giro: h.giro + Math.PI * (1.2 * gira + 1.8 * gira ** 3),
    opacidad: suave(tramo(t, -1000, -520)) * (t < 0 ? 1 : 0),
  };
}

/** The colors a particle can be: the pink atom gives two ribbons, the gold one gives one. */
export function cintaDeParticula(k: number): number {
  if (k % 2) return 1;
  return (k / 2) % 2 ? 2 : 0;
}
export const colorDeHilo = (k: number): string => COLORES_DE_HAZ[cintaDeParticula(k)];

const TARDA_EN_LLEGAR = 620;
/** Each thread leaves its atom a little after the one before: the atom unravels, it does not burst. */
const saleHilo = (k: number): number => -DESTEJE_MS + 60 + Math.floor(k / 2) * 30;

/** How far thread `k` has gone from its orbit to its ribbon, 0 to 1. */
export function avanceDeHilo(k: number, t: number): number {
  return suave(tramo(t, saleHilo(k), saleHilo(k) + TARDA_EN_LLEGAR));
}

/**
 * Where particle `k` of `cuantas` is at `t`, coming from `orbita` (where its atom has it): it swings
 * out of the orbit and up into its place on its ribbon, and from there it goes down with it.
 */
export function particulaEnHilo(
  k: number,
  cuantas: number,
  orbita: Punto,
  t: number,
  eje: EjeDeLuz,
  alcance: number,
): Punto {
  const m = avanceDeHilo(k, t);
  if (m === 0) return orbita;
  const fase = (cintaDeParticula(k) * Math.PI * 2) / COLORES_DE_HAZ.length;
  const s = (Math.floor(k / 2) + 0.5) / (cuantas / 2);
  const destino = puntoDeHaz(eje, hacesQueLlegan(t, alcance), fase, s);
  const dx = destino.x - orbita.x;
  const dy = destino.y - orbita.y;
  // To the side of the way there, the pink ones and the gold ones each around their own side.
  const arco = 0.38 * Math.sin(Math.PI * m) * (k % 2 ? 1 : -1);
  return { x: orbita.x + dx * m - dy * arco, y: orbita.y + dy * m + dx * arco };
}

export interface Hilo {
  /** How far back in time the thread reaches. */
  readonly cola: number;
  readonly opacidad: number;
  /** What is left of the round particle at the thread's head, 0 to 1. */
  readonly bola: number;
}

/** A particle's tail stretches into a thread as it leaves, and the ribbon takes it when it arrives. */
export function hiloDe(k: number, t: number): Hilo {
  const sale = saleHilo(k);
  const llega = sale + TARDA_EN_LLEGAR;
  const entrega = suave(tramo(t, llega - 60, llega + 260));
  return {
    cola: mezcla(85, 330, suave(tramo(t, sale, sale + 300))),
    opacidad: tramo(t, sale, sale + 120) * (1 - entrega),
    bola: 1 - suave(tramo(t, sale + 60, llega)),
  };
}

/** How much of orbit `j` (0 to 2) of an atom is left: each one is pulled out like a thread. */
export function orbitaQueQueda(j: number, t: number): number {
  return 1 - suave(tramo(t, -DESTEJE_MS + j * 160, -DESTEJE_MS + 520 + j * 160));
}

export interface Destello {
  /** How open it is, 0 to 1. */
  readonly r: number;
  readonly opacidad: number;
}

/** A short flash around `t` = 0. */
const destelloEn = (t: number): Destello => ({
  r: suave(tramo(t, -120, 260)),
  opacidad: suave(tramo(t, -120, 0)) * (1 - suave(tramo(t, 20, 300))),
});

/** The two of the birth: where the braid closes, and her lamp lighting up. */
export function destelloDelNacimiento(t: number): Destello {
  return destelloEn(t < LAMPARA_MS / 2 ? t : t - LAMPARA_MS);
}
