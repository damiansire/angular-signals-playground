import { azar } from '../../libs/azar';
import { MUESTRAS, PASO, distancia, enElAnillo, tocaLasObras } from '../../libs/lo-construido';
import { limitar } from '../../libs/muelle';
import {
  NIVEL,
  alturaDelPuente,
  alturaEn,
  dentroDe,
  type Brote,
  type Terreno,
  type Trecho,
} from '../../libs/suelo-de-la-base';
import { RADIO } from '../base/base-escena';
import { CRATERES } from '../vuelo/vuelo-mundo';
import { dibujarCasa, dibujarHumo, loQueOcupa, type Porte } from './dibujo-casas';
import { dibujarPlanta } from './dibujo-plantas';
import type { Mata } from './pasto-de-la-base';
import {
  TAU,
  TINTA,
  TINTA_DEL_SUELO,
  bola,
  figura,
  mezclarColor,
  salePasado,
  type Lienzo,
} from './pincel';
import { parado, punto, type Vista } from './vista';

export interface CasaALaVista extends Porte {
  /** How high its floor is now: it follows the ground. */
  readonly y: number;
  /** Since it started to put itself together, in seconds. */
  readonly edad: number;
  /** Where its stilts are, from its middle. */
  readonly pilotes: readonly number[];
}
/** From 0 to 1, and a little more on the way. */
interface QueCrece {
  readonly crece: number;
}
export type PlantaALaVista = Brote & QueCrece;
export type PuenteALaVista = Trecho & QueCrece;

/** What was built, as it is on the screen now: it follows the signals a little behind. */
export interface LoQueSeVe {
  readonly alturas: Terreno;
  readonly camino: readonly number[];
  readonly agua: readonly Trecho[];
  readonly puentes: readonly PuenteALaVista[];
  readonly casas: readonly CasaALaVista[];
  readonly plantas: readonly PlantaALaVista[];
  readonly pasto: readonly Mata[];
  /** How green the base is, from 0 to 1. */
  readonly verde: number;
}

/** The same green over the same sand as the still drawing of the base. */
const PASTO_CRECIDO = '#5fb08a';
export const colorDeLaTierra = (verde: number): string =>
  mezclarColor('#e9d8b4', PASTO_CRECIDO, verde);

/** What fits in a window, in samples: the rest of the planet is not drawn. */
export function tramoALaVista(v: Vista, ancho: number, alto: number): Trecho {
  const arriba = (-v.giro / TAU) * MUESTRAS;
  const media = v.cy > alto ? (ancho / 2 + Math.abs(v.cx - ancho / 2)) / ((RADIO - 80) * v.s) : 1;
  const angulo = media < 1 ? Math.asin(media) : Math.PI;
  const lado = Math.min(MUESTRAS / 2, Math.ceil((angulo / TAU) * MUESTRAS) + 2);
  return { a: Math.floor(arriba) - lado, b: Math.floor(arriba) + lado };
}

const cerca = ({ a, b }: Trecho, i: number, media: number): boolean =>
  Math.abs(distancia(i, (a + b) / 2)) <= (b - a) / 2 + media / PASO;

/** What stands on the ground, whose feet the ground covers later. With `t` at 0, nothing sways. */
export function dibujarLoQueSeLevanta(
  ctx: Lienzo,
  v: Vista,
  p: LoQueSeVe,
  t: number,
  tramo: Trecho,
): void {
  for (const m of p.pasto) {
    if (!cerca(tramo, m.i, 20)) continue;
    parado(ctx, v, m.i, m.h, (c) => dibujarMata(c, m));
  }
  for (const { i, planta, crece } of p.plantas) {
    if (!planta || planta === 'nenufar' || !cerca(tramo, i, 60)) continue;
    parado(ctx, v, i, alturaEn(p.alturas, i) - 1, (c) => {
      c.scale(crece, crece);
      dibujarPlanta(c, planta, i, t);
    });
  }
  for (const casa of p.casas) {
    if (!cerca(tramo, casa.c, loQueOcupa(casa).media)) continue;
    parado(ctx, v, casa.c, casa.y, (c) => {
      for (const x of casa.pilotes) {
        // The ground falls away from under a wide house.
        const curva = (RADIO + casa.y) * (1 - Math.cos(x / RADIO));
        const largo = casa.y - alturaEn(p.alturas, casa.c + x / PASO) - curva + 14;
        if (largo < 4) continue;
        c.beginPath();
        c.rect(x - 4.5, 4, 9, largo);
        figura(c, '#a8704a');
      }
      dibujarCasa(c, casa, casa.edad);
      if (t > 0 && casa.edad > 2) dibujarHumo(c, casa, t);
    });
  }
}

function dibujarMata(ctx: Lienzo, m: Mata): void {
  if (m.d) {
    ctx.fillStyle = m.color;
    ctx.fill(trazo(m.d));
    return;
  }
  ctx.strokeStyle = '#3f8f6c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -m.alto);
  ctx.stroke();
  bola(ctx, 0, -m.alto, 6, m.color);
  bola(ctx, 0, -m.alto, 2.4, '#e9a52c');
}
const trazos = new Map<string, Path2D>();
function trazo(d: string): Path2D {
  let ya = trazos.get(d);
  if (!ya) trazos.set(d, (ya = new Path2D(d)));
  return ya;
}

/** `nivel`: where the surface is drawn. On top of the round ground of the flight it has to cover it. */
export function dibujarElAgua(
  ctx: Lienzo,
  v: Vista,
  p: LoQueSeVe,
  t: number,
  tramo: Trecho,
  nivel = NIVEL,
): void {
  for (const lago of p.agua) {
    if (!cerca(tramo, (lago.a + lago.b) / 2, ((lago.b - lago.a) / 2) * PASO)) continue;
    const { a, b } = lago;
    const superficie = (i: number): number => {
      const adentro = nivel > NIVEL ? 1 : Math.min(1, Math.min(i - a, b - i) / 4);
      const orilla = Math.min(nivel, alturaEn(p.alturas, i));
      return orilla + (nivel + Math.sin(i * 0.8 + t * 2.2) * 1.1 - orilla) * adentro;
    };
    ctx.beginPath();
    for (let i = a; i <= b; i++) ctx.lineTo(...punto(v, i, superficie(i)));
    for (let i = b; i >= a; i--)
      ctx.lineTo(...punto(v, i, Math.min(alturaEn(p.alturas, i), NIVEL) - 6));
    ctx.closePath();
    const medio = (a + b) / 2;
    const g = ctx.createLinearGradient(...punto(v, medio, nivel), ...punto(v, medio, nivel - 70));
    g.addColorStop(0, '#8fdde0');
    g.addColorStop(1, '#2f8fa8');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.beginPath();
    for (let i = a + 1; i < b; i++) ctx.lineTo(...punto(v, i, superficie(i)));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2.6 * v.s;
    ctx.stroke();
  }
  for (const { i, planta, crece } of p.plantas) {
    if (planta !== 'nenufar' || !cerca(tramo, i, 20)) continue;
    parado(ctx, v, i, nivel, (c) => {
      c.scale(crece, crece);
      dibujarPlanta(c, planta, i, t);
    });
  }
}

/** The whole ground in sight, from its surface to the middle of the planet. */
export function dibujarElSuelo(ctx: Lienzo, v: Vista, p: LoQueSeVe, tramo: Trecho): void {
  const entero = tramo.b - tramo.a >= MUESTRAS;
  const superficie = (): void => {
    ctx.beginPath();
    for (let i = tramo.a; i <= tramo.b; i++) ctx.lineTo(...punto(v, i, alturaEn(p.alturas, i)));
  };
  superficie();
  ctx.lineWidth = 4 * v.s;
  ctx.strokeStyle = TINTA_DEL_SUELO;
  ctx.lineJoin = 'round';
  ctx.stroke();
  if (!entero) {
    // Down to the widest of the planet, on both sides: straight to its center, a tall screen saw the sky.
    ctx.lineTo(v.cx + RADIO * v.s, v.cy);
    ctx.lineTo(v.cx - RADIO * v.s, v.cy);
  }
  ctx.closePath();
  ctx.fillStyle = colorDeLaTierra(p.verde);
  ctx.fill();
  ctx.save();
  ctx.clip();
  dibujarLaOrilla(ctx, v, p, tramo);
  ctx.translate(v.cx, v.cy);
  ctx.rotate(v.giro);
  ctx.scale(v.s, v.s);
  ctx.fillStyle = 'rgba(122, 90, 44, 0.16)';
  for (const { x, y, rx, ry, giro } of CRATERES) {
    ctx.beginPath();
    ctx.ellipse(x, y - RADIO, rx, ry, (giro * Math.PI) / 180, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** From how high each one covers the ground, and how thick it gets, a little further up. */
const EN_LO_ALTO = [
  { desde: 84, grueso: 24, tono: '#a9a3b5' },
  { desde: 132, grueso: 26, tono: '#ffffff' },
] as const;
const SE_AFINA_EN = 26;
const PLAYA = { lado: 5, grueso: 14, tono: '#f0dfb2' } as const;

/** Sand by the water, rock up high and snow on the top, along the edge of a ground already clipped. */
export function dibujarLaOrilla(ctx: Lienzo, v: Vista, p: LoQueSeVe, tramo: Trecho): void {
  // On a steep slope the band is measured across it, or it would thin out to a line.
  const alto = (i: number): number => alturaEn(p.alturas, i);
  const inclinado = (i: number): number =>
    Math.min(2, Math.hypot(1, (alto(i + 3) - alto(i - 3)) / (6 * PASO)));
  const banda = (tono: string, grueso: (i: number) => number): void => {
    let desde: number | null = null;
    for (let i = tramo.a; i <= tramo.b; i++) {
      const hay = i < tramo.b && grueso(i) > 0;
      if (hay) desde ??= i;
      if (hay || desde === null) continue;
      ctx.beginPath();
      for (let k = desde - 1; k <= i; k++) ctx.lineTo(...punto(v, k, alto(k) + 1));
      for (let k = i; k >= desde - 1; k--)
        ctx.lineTo(...punto(v, k, alto(k) - Math.max(0, grueso(k)) * inclinado(k)));
      ctx.fillStyle = tono;
      ctx.fill();
      desde = null;
    }
  };
  const playas = p.agua.map(({ a, b }) => ({ a: a - PLAYA.lado, b: b + PLAYA.lado }));
  banda(PLAYA.tono, (i) => {
    const playa = dentroDe(playas, i);
    if (!playa) return 0;
    // From its middle: across a lake of half a planet, the short way to a shore is the other way around.
    const aLaOrilla = (playa.b - playa.a) / 2 - Math.abs(distancia(i, (playa.a + playa.b) / 2));
    return PLAYA.grueso * Math.min(1, aLaOrilla / 4);
  });
  for (const { desde, grueso, tono } of EN_LO_ALTO)
    banda(tono, (i) => {
      const cubre = Math.min(1, (alto(i) - desde) / SE_AFINA_EN);
      // It does not end in a ruler's line: some of it lies in the cracks.
      return cubre * (grueso + (azar(enElAnillo(i) >> 1) - 0.4) * 14);
    });
}

/** Flat stones along the ground, each with its own size. Over the water they are the bridge's. */
export function dibujarElCamino(ctx: Lienzo, v: Vista, p: LoQueSeVe, tramo: Trecho): void {
  for (const i of p.camino) {
    if (i % 2 || !cerca(tramo, i, 0) || dentroDe(p.puentes, i) || dentroDe(p.agua, i)) continue;
    const cuesta = alturaEn(p.alturas, i + 1) - alturaEn(p.alturas, i - 1);
    parado(ctx, v, i, alturaEn(p.alturas, i), (c) => {
      c.rotate(-Math.atan2(cuesta, 2 * PASO));
      c.beginPath();
      c.ellipse(0, 1.5 + azar(i) * 1.5, 5 + azar(i + 9) * 1.6, 3.4, 0, 0, TAU);
      figura(c, azar(i + 3) > 0.5 ? '#efe4d2' : '#d8c9b6', 2);
    });
  }
}

/** Its planks, that come up from the middle to the shores, and then the rail. */
export function dibujarPuente(ctx: Lienzo, v: Vista, q: PuenteALaVista, alturas: Terreno): void {
  const largo = q.b - q.a;
  const tablas = Math.max(4, Math.round(largo / 2.4));
  const alto = (i: number): number => alturaDelPuente(q, alturas, i);
  for (let k = 0; k <= tablas; k++) {
    const u = k / tablas;
    const llego = limitar(q.crece * 1.6 - Math.abs(u - 0.5) * 1.2, 0, 1);
    if (llego <= 0) continue;
    const i = q.a + u * largo;
    parado(ctx, v, i, alto(i) - 46 * (1 - salePasado(llego)), (c) => {
      c.rotate(-Math.atan2(alto(i + 0.5) - alto(i - 0.5), PASO));
      c.beginPath();
      c.roundRect(-6.4, -1, 12.8, 7, 2);
      figura(c, k % 2 ? '#c98d5a' : '#b97c4c', 2.2);
      if (k % 3) return;
      c.beginPath();
      c.rect(-1.8, -17, 3.6, 17);
      figura(c, '#a8704a', 1.8);
    });
  }
  if (q.crece < 0.95) return;
  ctx.beginPath();
  for (let k = 0; k <= tablas; k++) {
    const i = q.a + (k / tablas) * largo;
    ctx.lineTo(...punto(v, i, alto(i) + 17));
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 6.4 * v.s;
  ctx.stroke();
  ctx.strokeStyle = '#d9a06a';
  ctx.lineWidth = 3 * v.s;
  ctx.stroke();
}

/** Over the round ground of the base, the water covers its line. */
const NIVEL_SOBRE_EL_DISCO = 3;
/** How deep the ground is painted again: the feet of what stands on it, and the sand of a shore. */
const FRANJA = 32;

/**
 * What was built, for who has the planet already there as a plain disc: only what is not that disc is
 * painted, over it, and the ground goes along with its color.
 */
export function dibujarSobreElDisco(ctx: Lienzo, v: Vista, p: LoQueSeVe, tramo: Trecho): void {
  dibujarLoQueSeLevanta(ctx, v, p, 0, tramo);
  dibujarElAgua(ctx, v, p, 0, tramo, NIVEL_SOBRE_EL_DISCO);
  const superficie = new Path2D();
  const franja = new Path2D();
  // Where the buildings go the ground is always the disc: painted again, it covered their feet.
  const suyo = Array.from({ length: tramo.b - tramo.a + 1 }, (_, k) => tramo.a + k).filter(
    (i) => !tocaLasObras(i, -1),
  );
  for (const i of suyo) {
    const en = punto(v, i, alturaEn(p.alturas, i));
    superficie.lineTo(...en);
    franja.lineTo(...en);
  }
  for (const i of suyo.reverse())
    franja.lineTo(...punto(v, i, Math.min(alturaEn(p.alturas, i), 0) - FRANJA));
  franja.closePath();
  ctx.fillStyle = colorDeLaTierra(p.verde);
  ctx.fill(franja);
  ctx.save();
  ctx.clip(franja);
  dibujarLaOrilla(ctx, v, p, tramo);
  ctx.restore();
  ctx.lineWidth = 4 * v.s;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = TINTA_DEL_SUELO;
  ctx.stroke(superficie);
  // The green of the disc lies over the inner half of its line: without it, the line got thicker here.
  ctx.save();
  ctx.clip(franja);
  ctx.globalAlpha = p.verde;
  ctx.strokeStyle = PASTO_CRECIDO;
  ctx.stroke(superficie);
  ctx.restore();
  dibujarElCamino(ctx, v, p, tramo);
  for (const q of p.puentes) dibujarPuente(ctx, v, q, p.alturas);
}
