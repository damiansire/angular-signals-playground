import { azar } from '../../libs/azar';
import { esVertical, type Visor } from '../cinematicas/camara';
import { COLORES_DE_FLOR, mataDePasto } from '../planeta/pasto';

/**
 * Where everything stands on the base (ADR 0045). The planet's top is (0, 0) and its center is below;
 * whatever stands on it has an angle. The planet turns so the building of the chapter is in sight.
 */
export const RADIO = 900;

export const ANGULOS = {
  remache: -24,
  tesoreria: 0,
  bandera: 10.7,
  mercado: 21.5,
  baliza: 38.5,
} as const;

/** How far the planet turns for the new building to be in sight, by how many there are. */
const GIROS = [0, 0, -10.5, -17.6] as const;

/** What must always fit: the buildings side by side, and one with the crew above and its code below. */
const ANCHO = 760;
const ANCHO_DE_TRES = 940;
const ALTO = 620;

export interface Punto {
  readonly x: number;
  readonly y: number;
}

export interface EscenaDeLaBase {
  /** The window on the scene, in its units; `escala` is how many pixels one of them takes. */
  readonly vista: Punto & { readonly ancho: number; readonly alto: number };
  readonly escala: number;
  /** How much smaller all of it is for the third building to fit: the flight gets that back. */
  readonly acerca: number;
  readonly giro: number;
  readonly naves: Punto & { readonly escala: number };
  readonly angie: Punto & { readonly ancho: number };
}

/** The point of the ground at an angle, with the planet turned. */
export function enElSuelo(angulo: number, giro: number): Punto {
  const a = ((angulo + giro) * Math.PI) / 180;
  return { x: Math.sin(a) * RADIO, y: RADIO - Math.cos(a) * RADIO };
}

/** `alaVista`: the buildings the planet has turned to. The sky is laid out for all of them. */
export function armarEscena(visor: Visor, obras: number, alaVista = obras): EscenaDeLaBase {
  const vertical = esVertical(visor);
  const deDos = Math.min(visor.ancho / ANCHO, visor.alto / ALTO) || 1;
  const escala = obras > 2 ? Math.min(visor.ancho / ANCHO_DE_TRES, deDos) || 1 : deDos;
  const ancho = visor.ancho / escala;
  const alto = visor.alto / escala;
  const y = -alto * (vertical ? 0.62 : 0.6);
  const media = ancho / 2;
  return {
    vista: { x: -media, y, ancho, alto },
    escala,
    acerca: deDos / escala,
    // With one building there is room for Remache beside it; on a phone, only if she moves in.
    giro: alaVista > 1 ? GIROS[Math.min(alaVista, GIROS.length - 1)] : vertical ? 7.5 : 0,
    // Over the flag once there are two buildings: at the side they flew across the market's board.
    naves: vertical
      ? { x: 175, y: Math.max(y + 130, -540), escala: 1.2 }
      : { x: obras > 2 ? -96 : obras > 1 ? 62 : Math.min(media - 170, 400), y: y + 105, escala: 1 },
    angie: vertical
      ? { x: -media + 145, y: Math.max(y + 130, -540), ancho: 200 }
      : { x: -Math.min(media - 130, 480), y: y + 120, ancho: 150 },
  };
}

const PASTO_DESDE = -52;
const PASTO_HASTA = 52;
/** Nothing grows through what stands there. */
const libre = (g: number): boolean =>
  Math.abs(g - ANGULOS.remache) > 9 &&
  Math.abs(g - ANGULOS.tesoreria) > 10 &&
  Math.abs(g - ANGULOS.mercado) > 12 &&
  Math.abs(g - ANGULOS.baliza) > 5;

/** From the foot of the treasury to another building, under the grass and as deep as `hondo`. */
function hiloHasta(angulo: number, hondo: number): string {
  const a = enElSuelo(ANGULOS.tesoreria + 5, 0);
  const b = enElSuelo(angulo, 0);
  return `M${a.x} ${a.y + 18}Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + hondo} ${b.x} ${b.y + 18}`;
}
export const HILOS = {
  mercado: hiloHasta(ANGULOS.mercado - 5, 62),
  baliza: hiloHasta(ANGULOS.baliza - 1.5, 200),
} as const;

/** All the parts of the eleven buildings: with every one of them standing, the base is green. */
const PARTES_DE_TODO = 36;
export function verdeCon(partes: number): number {
  return Math.min(1, (1.6 * partes) / PARTES_DE_TODO);
}

/** The base turns green as it is built: each tuft waits for its share (`desde`, from 0 to 1). */
export const PASTO = Array.from({ length: 74 }, (_, i) => ({
  giro: +(PASTO_DESDE + (i / 73) * (PASTO_HASTA - PASTO_DESDE) + azar(i) * 0.9).toFixed(2),
  d: mataDePasto(12 + azar(i + 300) * 16),
  clara: azar(i + 900) > 0.55,
  desde: azar(i + 60),
})).filter((m) => libre(m.giro));

export const FLORES = Array.from({ length: 34 }, (_, i) => ({
  giro: +(PASTO_DESDE + azar(i + 40) * (PASTO_HASTA - PASTO_DESDE)).toFixed(2),
  alto: +(16 + azar(i + 77) * 18).toFixed(1),
  color: COLORES_DE_FLOR[i % COLORES_DE_FLOR.length],
  desde: azar(i + 210),
})).filter((f) => libre(f.giro));

export const ESTRELLAS = Array.from({ length: 90 }, (_, i) => ({
  x: +(azar(i * 3 + 1) * 100).toFixed(2),
  y: +(azar(i * 5 + 2) * 78).toFixed(2),
  r: +(1.2 + azar(i * 7 + 3) * 2.2).toFixed(1),
  o: +(0.3 + azar(i * 11 + 4) * 0.6).toFixed(2),
}));
