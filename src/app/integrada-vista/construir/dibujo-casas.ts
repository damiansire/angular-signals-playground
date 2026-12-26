import { azar } from '../../libs/azar';
import type { Casa, Estilo } from '../../libs/lo-construido';
import { limitar } from '../../libs/muelle';
import { ALTO_DE_PISO } from '../../libs/suelo-de-la-base';
import { TAU, TINTA, bola, figura, poligono, salePasado, type Lienzo } from './pincel';

/** A house as it is drawn: where it stands does not matter. */
export type Porte = Pick<Casa, 'c' | 'ancho' | 'pisos' | 'estilo'>;

interface Pieza {
  /** Its middle, from the middle of the house's floor. */
  readonly x: number;
  readonly y: number;
  readonly dibujar: (ctx: Lienzo) => void;
  /** It does not fly in: it appears in its place. */
  readonly quieta?: boolean;
}

const PAREDES: Readonly<Record<Estilo, string>> = {
  gema: '#fbeede',
  hongo: '#f3e3c8',
  taller: '#dcefe9',
};
const MADERA = '#a8704a';
/** Somebody lives there: the windows are always lit. */
const VENTANA = '#ffd96a';

/** Between the arrival of one piece and the next, and what each one takes. In seconds. */
const ENTRE_PIEZAS_S = 0.075;
const TARDA_S = 0.46;

/** The pieces of a house, in the order they arrive: from the ground up. */
function piezasDe(casa: Porte): readonly Pieza[] {
  const { ancho, pisos } = casa;
  const alto = -2 - pisos * ALTO_DE_PISO;
  const piezas: Pieza[] = [
    {
      x: 0,
      y: 3,
      dibujar: (ctx) => {
        ctx.beginPath();
        ctx.roundRect(-ancho / 2 - 6, -5, ancho + 12, 13, 4);
        figura(ctx, '#c9b48f');
      },
    },
  ];
  for (let p = 0; p < pisos; p++) piezas.push(...pisoDe(casa, p));
  piezas.push({
    x: ancho * 0.3,
    y: alto - 34,
    dibujar: (ctx) => {
      ctx.beginPath();
      ctx.rect(-8, -22, 16, 44);
      figura(ctx, '#b98a6a');
      ctx.beginPath();
      ctx.rect(-11, -26, 22, 8);
      figura(ctx, '#d0a583');
    },
  });
  piezas.push(...TECHOS[casa.estilo](ancho, alto));
  return piezas;
}

function pisoDe({ ancho, estilo }: Porte, piso: number): readonly Pieza[] {
  const columnas = Math.max(1, Math.round(ancho / 50));
  const w = ancho / columnas;
  const y = -2 - piso * ALTO_DE_PISO;
  const piezas: Pieza[] = Array.from({ length: columnas }, (_, k) => ({
    x: -ancho / 2 + w * (k + 0.5),
    y: y - ALTO_DE_PISO / 2,
    dibujar: (ctx) => {
      pared(ctx, w, PAREDES[estilo], k === 0, k === columnas - 1);
      if (piso === 0 && k === Math.floor(columnas / 2)) puerta(ctx, estilo);
      else ventana(ctx, estilo);
    },
  }));
  if (piso > 0)
    piezas.push({
      x: 0,
      y,
      dibujar: (ctx) => {
        ctx.beginPath();
        ctx.roundRect(-ancho / 2 - 3, -3.5, ancho + 6, 7, 2);
        figura(ctx, MADERA, 2.2);
      },
    });
  return piezas;
}

function pared(ctx: Lienzo, w: number, color: string, primera: boolean, ultima: boolean): void {
  const media = ALTO_DE_PISO / 2;
  ctx.fillStyle = color;
  // A hair wider: between two pieces of wall the night came through.
  ctx.fillRect(-w / 2 - 0.4, -media, w + 0.8, ALTO_DE_PISO);
  ctx.fillStyle = 'rgba(120, 70, 90, 0.09)';
  ctx.fillRect(-w / 2, -media, w, 9);
  ctx.strokeStyle = TINTA;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (const x of [...(primera ? [-w / 2] : []), ...(ultima ? [w / 2] : [])]) {
    ctx.moveTo(x, -media);
    ctx.lineTo(x, media);
  }
  ctx.stroke();
}

function puerta(ctx: Lienzo, estilo: Estilo): void {
  ctx.beginPath();
  ctx.moveTo(-11, 27);
  ctx.lineTo(-11, -4);
  ctx.arc(0, -4, 11, Math.PI, 0);
  ctx.lineTo(11, 27);
  ctx.closePath();
  figura(ctx, estilo === 'taller' ? '#e0803c' : '#55b7a3');
  bola(ctx, 0, -3, 4, '#ffe08a');
}

function ventana(ctx: Lienzo, estilo: Estilo): void {
  ctx.beginPath();
  if (estilo === 'hongo') ctx.arc(0, 0, 10, 0, TAU);
  else ctx.roundRect(-10, -12, 20, 24, estilo === 'gema' ? 10 : 2);
  figura(ctx, VENTANA);
  const alto = estilo === 'hongo' ? 10 : 12;
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.moveTo(0, -alto);
  ctx.lineTo(0, alto);
  ctx.lineWidth = 2;
  ctx.stroke();
  if (estilo === 'hongo') return;
  ctx.beginPath();
  ctx.rect(-13, 12, 26, 5);
  figura(ctx, MADERA, 2);
}

/** Over the last floor, `alto` high. */
const TECHOS: Readonly<Record<Estilo, (ancho: number, alto: number) => readonly Pieza[]>> = {
  gema(ancho, alto) {
    const T = 52 + ancho * 0.12;
    const izq = -ancho / 2 - 15;
    const der = -izq;
    const a = izq * 0.42;
    const b = -a;
    type Punto = readonly [number, number];
    const facetas: readonly (readonly [string, ...Punto[]])[] = [
      ['#d4026a', [izq, 0], [izq * 0.78, -T * 0.42], [a * 0.75, 0]],
      ['#f0167f', [izq * 0.78, -T * 0.42], [a, -T], [a * 0.75, 0]],
      ['#f637a8', [a, -T], [b, -T], [b * 0.55, 0], [a * 0.75, 0]],
      ['#e90464', [b, -T], [der * 0.8, -T * 0.42], [b * 0.55, 0]],
      ['#b8015f', [der * 0.8, -T * 0.42], [der, 0], [b * 0.55, 0]],
    ];
    const piezas: Pieza[] = facetas.map(([color, ...puntos]) => {
      const x = puntos.reduce((n, p) => n + p[0], 0) / puntos.length;
      const y = puntos.reduce((n, p) => n + p[1], 0) / puntos.length;
      return {
        x,
        y: alto + y,
        dibujar: (ctx) => {
          poligono(
            ctx,
            puntos.map(([px, py]) => [px - x, py - y]),
          );
          // Its own color closes the hairline between two facets.
          ctx.lineJoin = 'round';
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = color;
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.fill();
        },
      };
    });
    piezas.push({
      x: 0,
      y: alto,
      quieta: true,
      dibujar: (ctx) => {
        poligono(ctx, [
          [izq, 0],
          [izq * 0.78, -T * 0.42],
          [a, -T],
          [b, -T],
          [der * 0.8, -T * 0.42],
          [der, 0],
        ]);
        ctx.lineWidth = 2.6;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = TINTA;
        ctx.stroke();
      },
    });
    return piezas;
  },
  hongo(ancho, alto) {
    const rx = ancho / 2 + 24;
    const T = 48 + ancho * 0.2;
    return [
      {
        x: 0,
        y: alto + 2,
        dibujar: (ctx) => {
          ctx.beginPath();
          ctx.moveTo(-rx, 0);
          ctx.bezierCurveTo(-rx, -T * 1.25, rx, -T * 1.25, rx, 0);
          ctx.quadraticCurveTo(0, 16, -rx, 0);
          figura(ctx, '#d9603f');
          ctx.save();
          ctx.clip();
          ctx.fillStyle = '#e9805c';
          ctx.beginPath();
          ctx.ellipse(-rx * 0.35, -T * 0.62, rx * 0.5, T * 0.26, -0.35, 0, TAU);
          ctx.fill();
          ctx.fillStyle = '#fff1dc';
          for (const [x, y, r] of LUNARES) {
            ctx.beginPath();
            ctx.ellipse(x * rx, y * T, r, r * 0.8, 0, 0, TAU);
            ctx.fill();
          }
          ctx.restore();
        },
      },
    ];
  },
  taller(ancho, alto) {
    const cuantas = Math.max(5, Math.round((ancho + 30) / 22));
    const w = (ancho + 30) / cuantas;
    return Array.from({ length: cuantas }, (_, k) => {
      const x = -(ancho + 30) / 2 + w * (k + 0.5);
      return {
        x,
        y: alto - 16,
        dibujar: (ctx) => {
          // Each strip of the awning leans to the middle.
          ctx.beginPath();
          ctx.moveTo((x - w / 2) * 0.8 - x, -20);
          ctx.lineTo((x + w / 2) * 0.8 - x, -20);
          ctx.lineTo(w / 2, 12);
          ctx.arc(0, 12, w / 2, 0, Math.PI);
          ctx.closePath();
          figura(ctx, k % 2 ? '#fdf6ea' : '#4fb39c', 2.2);
        },
      };
    });
  },
};
const LUNARES = [
  [-0.55, -0.3, 10],
  [-0.1, -0.62, 13],
  [0.38, -0.34, 11],
  [0.72, -0.16, 7],
  [-0.2, -0.16, 7],
] as const;

/** How long a house takes to put itself together, in seconds. */
export function loQueTarda(casa: Porte): number {
  return piezasDe(casa).length * ENTRE_PIEZAS_S + TARDA_S;
}

/** What the last floor and the roof take, for the house that gets one more. */
export const TARDA_UN_PISO_S = 0.9;

/** `edad` is how long ago it started to put itself together, in seconds. */
export function dibujarCasa(ctx: Lienzo, casa: Porte, edad = Infinity): void {
  piezasDe(casa).forEach(({ x, y, dibujar, quieta }, k) => {
    const p = limitar((edad - k * ENTRE_PIEZAS_S) / TARDA_S, 0, 1);
    if (p <= 0) return;
    const falta = quieta ? 0 : 1 - salePasado(p);
    const suya = azar(k * 9.1 + casa.c) - 0.5;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, p * 3);
    ctx.translate(x + suya * 180 * falta, y - 170 * falta);
    ctx.rotate(suya * 2.4 * falta);
    dibujar(ctx);
    ctx.restore();
  });
}

/** The smoke of its chimney. */
export function dibujarHumo(ctx: Lienzo, { c, ancho, pisos }: Porte, t: number): void {
  const y = -64 - pisos * ALTO_DE_PISO;
  ctx.save();
  for (let k = 0; k < 4; k++) {
    const u = (t * 0.22 + k / 4 + azar(c)) % 1;
    ctx.globalAlpha = 0.5 * Math.sin(u * Math.PI);
    bola(ctx, ancho * 0.3 + Math.sin(u * 5 + k) * 5 + u * 14, y - u * 58, 4 + u * 9, '#fff');
  }
  ctx.restore();
}

/** From its floor to the top of its chimney, and from its middle to the edge of its roof. */
export function loQueOcupa({ ancho, pisos }: Porte): {
  readonly alto: number;
  readonly media: number;
} {
  return { alto: pisos * ALTO_DE_PISO + Math.max(66, 56 + ancho * 0.2), media: ancho / 2 + 28 };
}
