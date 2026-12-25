import { limitar } from '../../libs/muelle';
import {
  apego,
  parte,
  perseguir,
  suavizar,
  type Movil,
  type Nave,
  type Punto,
} from './vuelo-fisica';

/** Half of the screen, in units of the drawing at full size. */
export interface Media {
  readonly x: number;
  readonly y: number;
}

export interface Camara extends Movil {
  /** 1 on the ground, less out in space: it steps back as the ship goes faster and higher. */
  zoom: number;
  /** How far ahead of the ship it looks, on the screen. */
  delanteX: number;
  delanteY: number;
}

const ZOOM_EN_EL_ESPACIO = 0.7;
/** With all the push of the lights it steps back a little more. */
const SE_ABRE = 0.13;
const RAPIDEZ = 5.5;
/** The first moments it goes slower: it comes from the still drawing of the base. */
const RAPIDEZ_AL_EMPEZAR = 1.4;

/**
 * `acerca` is how much closer everything is seen away from the base, for the ships to be as big as
 * always when the still drawing had to step back to show all of its buildings.
 */
export function zoomA(altura: number, acerca = 1, enLaBase = true): number {
  const lejos = suavizar(altura, 280, 1300);
  const abajo = enLaBase ? 1 : acerca;
  return abajo + (ZOOM_EN_EL_ESPACIO * acerca - abajo) * lejos;
}

/**
 * How high over the ground the middle of the screen is. Flying low the ground takes the lower part and
 * not half of it, and what stands there is seen whole.
 */
function alturaDelOjo(altura: number, media: Media): number {
  const lejos = suavizar(altura, 240, 760);
  return altura * lejos + (media.y * 0.28 + altura * 0.42) * (1 - lejos);
}

/**
 * It leaves more room on the side the ship goes to, so what comes is seen in time. `hace` is how long
 * ago the hand took the ship, in seconds; `ver` is what should not be left out, from 0 to 1 of it.
 */
export function seguirALaNave(
  c: Camara,
  n: Nave,
  media: Media,
  hace: number,
  dt: number,
  acerca = 1,
  ver: (Punto & { readonly cuanto: number }) | null = null,
): void {
  const cos = Math.cos(n.arriba);
  const sin = Math.sin(n.arriba);
  const abre = 1 - SE_ABRE * n.impulso * (1 - apego(n.altura));
  c.zoom *= Math.pow((zoomA(n.altura, acerca, n.cerca === 0) * abre) / c.zoom, parte(dt, 0.55));
  const x = (media.x / c.zoom) * 0.42;
  const y = (media.y / c.zoom) * 0.3;
  let quiereX = limitar((n.vx * cos + n.vy * sin) * 0.55, -x, x);
  let quiereY = limitar((n.vy * cos - n.vx * sin) * 0.45, -y, y);
  if (ver) {
    const dx = (ver.x - n.x) * cos + (ver.y - n.y) * sin;
    const dy = (ver.y - n.y) * cos - (ver.x - n.x) * sin;
    quiereX += (limitar(dx * 0.8, -x * 1.6, x * 1.6) - quiereX) * ver.cuanto;
    quiereY += (limitar(dy, -y * 1.9, y * 1.9) - quiereY) * ver.cuanto;
  }
  const sube = alturaDelOjo(n.altura, media) - n.altura;
  const llega = parte(dt, 0.5);
  c.delanteX += (quiereX - c.delanteX) * llega;
  c.delanteY += (quiereY - c.delanteY) * llega;
  perseguir(
    c,
    n.x + c.delanteX * cos - (c.delanteY - sube) * sin,
    n.y + c.delanteX * sin + (c.delanteY - sube) * cos,
    n.vx,
    n.vy,
    RAPIDEZ_AL_EMPEZAR + (RAPIDEZ - RAPIDEZ_AL_EMPEZAR) * suavizar(hace, 0, 1.3),
    dt,
  );
}

/** Closer than this to its ground, a planet is drawn exactly where it is. */
const CERCA = 420;
/** The distance at which it looks half its size. */
const LA_MITAD = 1000;

/**
 * Where a planet is seen. The next one is tens of screens away and would never show until the last
 * second, so distance is squeezed: far away it is a dot near the edge of the screen, it grows on the
 * way, and close by it is at its real place and size. (dx, dy) goes from the middle of the screen to
 * its center, and so does the answer.
 */
export function enElCielo(
  dx: number,
  dy: number,
  radio: number,
  media: Media,
): { readonly x: number; readonly y: number; readonly escala: number } {
  const lejos = Math.hypot(dx, dy) || 1;
  const x = dx / lejos;
  const y = dy / lejos;
  const borde = Math.min(
    media.x / Math.max(Math.abs(x), 1e-6),
    media.y / Math.max(Math.abs(y), 1e-6),
  );
  const alcance = borde * 0.8;
  const exacto = Math.min(CERCA, alcance * 0.7);
  const deMas = lejos - radio - exacto;
  if (deMas <= 0) return { x: dx, y: dy, escala: 1 };
  const resto = alcance - exacto;
  const escala = LA_MITAD / (LA_MITAD + deMas);
  const centro = exacto + (resto * deMas) / (resto + deMas) + escala * radio;
  return { x: x * centro, y: y * centro, escala };
}

interface Visto extends Punto {
  readonly escala: number;
}

/**
 * Two planets next to each other, seen from far away: squeezed one by one they fell on top of each
 * other. The closest one says where the pair is and how big, and the other one keeps its place beside
 * it; far away, the two move in together if one was left out by a side. `lejos` is how far each one
 * is, `aUnLado` goes from the first to the second, and `mitad` is half of what the screen shows.
 */
export function dePares(
  vistos: readonly [Visto, Visto],
  lejos: readonly [number, number],
  aUnLado: Punto,
  radio: number,
  mitad: number,
): [Visto, Visto] {
  const elOtro = suavizar(lejos[0] - lejos[1], -PAREJOS, PAREJOS);
  const desde = (i: 0 | 1, por: number): Visto => {
    const { x, y, escala } = vistos[i];
    return { x: x + aUnLado.x * por * escala, y: y + aUnLado.y * por * escala, escala };
  };
  const mezcla = (a: Visto, b: Visto): Visto => ({
    x: a.x + (b.x - a.x) * elOtro,
    y: a.y + (b.y - a.y) * elOtro,
    escala: a.escala + (b.escala - a.escala) * elOtro,
  });
  const par: [Visto, Visto] = [mezcla(desde(0, 0), desde(1, -1)), mezcla(desde(0, 1), desde(1, 0))];
  const { escala } = par[0];
  const cabe = Math.max(0, mitad - radio * escala * 0.8);
  const xs = par.map((p) => p.x);
  const sobra = Math.max(0, Math.max(...xs) - cabe) + Math.min(0, Math.min(...xs) + cabe);
  const entra = sobra * suavizar(escala, 0.75, 0.35);
  return [
    { ...par[0], x: par[0].x - entra },
    { ...par[1], x: par[1].x - entra },
  ];
}
/** Closer than this to being as far one as the other, both count. */
const PAREJOS = 300;

/** So much of its size is left between a planet far away and the ground in front of it. */
const AIRE_DEL_HORIZONTE = 0.35;

/**
 * A planet far away, moved up to where the ground does not cut it: a green bit behind the horizon did
 * not say "the base". Flying to the other side it does set, as what it is.
 */
export function sobreElHorizonte(
  lejano: { readonly x: number; readonly y: number; readonly escala: number },
  radio: number,
  suelo: { readonly x: number; readonly y: number; readonly radio: number },
): number {
  const dx = lejano.x - suelo.x;
  const hasta = suelo.radio + radio * (1 + AIRE_DEL_HORIZONTE);
  if (Math.hypot(dx, lejano.y - suelo.y) >= hasta || Math.abs(dx) >= hasta) return lejano.y;
  const libre = suelo.y - Math.sqrt(hasta * hasta - dx * dx);
  const abajo = lejano.y / (Math.hypot(lejano.x, lejano.y) || 1);
  return lejano.y + Math.min(0, libre - lejano.y) * (1 - suavizar(abajo, 0.5, 0.85));
}
