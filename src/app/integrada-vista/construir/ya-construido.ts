import {
  MUESTRAS,
  PASO,
  distancia,
  enElAnillo,
  type Construido,
  type Estilo,
} from '../../libs/lo-construido';
import {
  ALTO_DE_PISO,
  alturaDelPuente,
  alturaEn,
  cimientosDe,
  lagosDe,
  plantasDe,
  puentesDe,
  type Trecho,
} from '../../libs/suelo-de-la-base';
import { RADIO } from '../base/base-escena';
import { loQueOcupa } from './dibujo-casas';
import type { LoQueSeVe } from './dibujo-suelo';
import { TAU } from './pincel';

/** Everything that was built, finished and still. The grass of the base is drawn by whoever has it. */
export function yaConstruido(construido: Construido, verde: number): LoQueSeVe {
  const { terreno, camino, casas, semillas } = construido;
  const agua = lagosDe(terreno);
  const cimientos = cimientosDe(casas, terreno);
  // Outside the lakes, a ground a little under the disc's would leave a sliver of it over the line.
  const mojado = new Set(agua.flatMap(({ a, b }) => rango(a, b)));
  return {
    alturas: Array.from(terreno, (h, i) => (mojado.has(i) ? h : Math.max(h, 0))),
    camino,
    agua,
    puentes: puentesDe(camino, agua).map((q) => ({ ...q, crece: 1 })),
    casas: casas.map((casa, k) => ({
      ...casa,
      y: cimientos[k].alto,
      edad: Infinity,
      pilotes: cimientos[k].pilotes.map((p) => p.x),
    })),
    plantas: plantasDe(semillas, terreno, agua, casas, camino).map((b) => ({ ...b, crece: 1 })),
    pasto: [],
    verde,
  };
}

const rango = (a: number, b: number): number[] =>
  Array.from({ length: b - a + 1 }, (_, k) => a + k);

/** The ring is painted by pieces of this many samples: only the ones with something on them. */
const PEDAZO = 45;
/** The tallest plant, and what a bridge has over its shores. */
const PLANTA = { alto: 100, media: 60 } as const;
const BARANDA = 26;

export interface Pedazo extends Trecho {
  /** From the ground, how high and how deep it goes. */
  readonly alto: number;
  readonly hondo: number;
}

/** What has to be painted over the disc. What was not touched stays being the disc. */
export function pedazosDe(p: LoQueSeVe): readonly Pedazo[] {
  return Array.from({ length: MUESTRAS / PEDAZO }, (_, k): Pedazo | null => {
    const c = k * PEDAZO;
    const a = c - Math.floor(PEDAZO / 2);
    const b = a + PEDAZO;
    const toca = (i: number, media: number): boolean =>
      Math.abs(distancia(i, c)) <= PEDAZO / 2 + media / PASO;
    const suyas = rango(a, b).map((i) => alturaEn(p.alturas, i));
    const altos = [
      ...suyas.filter((h) => h > 0),
      ...p.casas.filter((q) => toca(q.c, loQueOcupa(q).media)).map((q) => q.y + loQueOcupa(q).alto),
      ...p.plantas
        .filter((q) => q.planta && toca(q.i, PLANTA.media))
        .map((q) => alturaEn(p.alturas, q.i) + PLANTA.alto),
      ...p.puentes
        .filter((q) => toca((q.a + q.b) / 2, ((q.b - q.a) / 2) * PASO))
        .map((q) => alturaDelPuente(q, p.alturas, (q.a + q.b) / 2) + BARANDA),
    ];
    const hondo = Math.max(0, ...suyas.map((h) => -h));
    const pisado = p.camino.some((i) => toca(i, 8));
    if (!altos.length && !hondo && !pisado) return null;
    return { a, b, alto: Math.max(12, ...altos) + 8, hondo: hondo + 40 };
  }).filter((q) => q !== null);
}

export interface Siluetas {
  readonly cerros: string;
  readonly lagos: string;
  readonly casas: readonly {
    /** In degrees. */
    readonly angulo: number;
    readonly y: number;
    readonly ancho: number;
    readonly alto: number;
    readonly estilo: Estilo;
  }[];
}

/** From far away: the shape of the hills, the lakes and the houses, around (0, RADIO). */
export function siluetasDe(p: LoQueSeVe): Siluetas {
  const en = (i: number, h: number): string => {
    const a = (i / MUESTRAS) * TAU;
    const r = RADIO + h;
    return `${(Math.sin(a) * r).toFixed(0)} ${(RADIO - Math.cos(a) * r).toFixed(0)}`;
  };
  // One point every so many: from there, the rest is less than a pixel.
  const contorno = (de: readonly number[], arriba: (i: number) => number, abajo: number): string =>
    `M${de.map((i) => en(i, arriba(i))).join('L')}L${[...de]
      .reverse()
      .map((i) => en(i, abajo))
      .join('L')}Z`;
  const cada3 = rango(0, MUESTRAS / 3).map((i) => i * 3);
  const alto = (i: number): number => Math.max(0, alturaEn(p.alturas, i));
  const cerros: string[] = [];
  let cerro: number[] = [];
  for (const i of cada3) {
    if (alto(enElAnillo(i)) > 0) cerro.push(i);
    else if (cerro.length) {
      cerros.push(contorno([cerro[0] - 3, ...cerro, i], alto, -20));
      cerro = [];
    }
  }
  return {
    cerros: cerros.join(''),
    lagos: p.agua
      .map(({ a, b }) => contorno(rango(a, b), (i) => Math.min(0, alturaEn(p.alturas, i)), 4))
      .join(''),
    casas: p.casas.map(({ c, y, ancho, pisos, estilo }) => ({
      angulo: (c / MUESTRAS) * 360,
      y,
      ancho,
      alto: pisos * ALTO_DE_PISO,
      estilo,
    })),
  };
}
