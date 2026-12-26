/**
 * La partida guardada: lo que el jugador ya estableció, qué cinemáticas vio y si ya pasó por el
 * prólogo. Sin esto el recorrido era un juego que se borra al recargar: resolvías medio acto, la
 * pestaña se cerraba, y volvías al principio sin nada resuelto.
 *
 * Vive en `localStorage` bajo `signals-cuaderno` (la clave que se decidió para "el cuaderno", al
 * lado de `signals-carrito`). Es un boundary externo: cualquiera lo puede editar a mano o dejarlo a
 * medio escribir, así que todo lo que entra se valida contra la forma real del recorrido y lo que
 * no encaja se descarta en silencio. Una partida rota no puede romper el recorrido.
 */

import { costoDeLosViajes, leerViajes, pagoDeLasObras, pasajeA } from './la-base';
import {
  SIN_CONSTRUIR,
  costoDeLoConstruido,
  leerConstruido,
  type Construido,
} from './lo-construido';
import {
  SIN_PIEZAS,
  costoDe,
  leerCompradas,
  leerEquipo,
  type Equipo,
  type IdDePieza,
} from './piezas';

export const CLAVE_PARTIDA = 'signals-cuaderno';

/**
 * Si el formato cambia de manera incompatible, se sube. Una versión con migración se lee y se
 * traduce; una sin migración arranca de cero.
 */
const VERSION = 4;

/**
 * Cómo se lee hoy un lugar del recorrido guardado con una versión anterior, o `null` si eso ya no
 * existe. Lo usan los ids establecidos y el punto donde quedó la historia.
 *
 * - En la 2 (2026-11-09) los sub-niveles 0/1 a 0/5 pasaron a ser las páginas del manual de a bordo
 *   del prólogo: el viejo `0/5` es el `0/0` de la 2. Sin esto, un `0/0` viejo (el árbol de HTML)
 *   aparecía como resuelto en un desafío que nunca se tocó.
 * - En la 3 (2026-11-09) el último sub-nivel de la Introducción pasó a ser el árbol de Signal
 *   Space, y la Introducción salió del recorrido: todo se corre un concepto para atrás. Lo resuelto
 *   en la historia no se marca en ningún lado.
 * - La 4 (2026-11-10) tiene la forma de la 3: lo que cambia es qué dice `prologo` (ver
 *   `DESDE_EL_MANUAL`).
 */
interface Lugar {
  readonly concepto: number;
  readonly sub: number;
}
const sinLaIntroduccion = (l: Lugar): Lugar | null =>
  l.concepto === 0 ? null : { concepto: l.concepto - 1, sub: l.sub };
const MIGRACIONES: Readonly<Record<number, (l: Lugar) => Lugar | null>> = {
  1: (l) => (l.concepto === 0 && l.sub !== 5 ? null : sinLaIntroduccion(l)),
  2: sinLaIntroduccion,
  3: (l) => l,
};

/**
 * Hasta la versión 3, `prologo` podía venir de un comienzo que todavía no tenía el manual ni el
 * árbol: la 3 se escribía encima de las 1 y 2 en cuanto la app las leía, y ya no se distinguen.
 * Con ese `prologo` la entrada iba directo al capítulo 1, y la Introducción no aparecía nunca más.
 * Una partida anterior con el comienzo visto lo retoma desde el manual; el viaje sigue donde estaba.
 */
const DESDE_EL_MANUAL: Punto = { lugar: 'prologo', linea: 'anom-manual' };

/**
 * El capítulo 0 era la Introducción: su cinemática se fue con ella. 12 es el final y 13 la
 * revelación, que va antes; 14 and 15 are the epilogue, after the ending.
 */
const CINEMATICAS = { primera: 1, ultima: 15 } as const;

export interface Partida {
  /** Sub-niveles establecidos como `"concepto/sub"`, ambos desde 0 (la URL usa sub desde 1). */
  readonly establecidos: readonly string[];
  /** Cinemáticas ya vistas, por número de capítulo (del 1 al 11; 12 es el final, 13 la revelación, 14-15 el epílogo). */
  readonly cinematicas: readonly number[];
  /** Ya vio el prólogo completo o lo salteó a propósito: al volver, la historia sigue en el viaje. */
  readonly prologo: boolean;
  /** Dónde quedó la historia: al recargar se sigue desde acá. `null` es el principio. */
  readonly punto: Punto | null;
  /**
   * Dónde quedó el viaje: al volver se sigue desde acá. `null` es el principio del viaje, o que ya
   * se terminó.
   */
  readonly viaje: LugarDelViaje | null;
  /** The workshop's pieces already bought (ADR 0039). What was earned is not stored: see `monedasGanadas`. */
  readonly compradas: readonly IdDePieza[];
  /** What each ship of the crew wears. */
  readonly equipo: Equipo;
  /**
   * Chapters whose trip was paid from the base (ADR 0045). Kept, and not derived from the cinematics
   * seen: whoever got there before the base existed, or by a link, owes nothing.
   */
  readonly viajes: readonly number[];
  /** What was built on the base by hand (ADR 0048). Its coins are not stored: see `monedasGastadas`. */
  readonly construido: Construido;
}

/**
 * Un lugar del viaje: el concepto (la misma posición que los ids) y la página de su hoja, desde 0.
 * La página -1 es la cinemática del capítulo, que va antes de sus páginas. El concepto que sigue al
 * último, con la página -1, es el cierre: la revelación y el final; con la página 0, el fin: la
 * historia ya se contó y queda su último cuadro.
 */
export interface LugarDelViaje {
  readonly concepto: number;
  readonly pagina: number;
}

/**
 * Un lugar de la historia continua desde donde se puede retomar. En el prólogo es la línea del
 * guion que abre el tramo; en el viaje, el lugar que dice `Partida.viaje`. La construcción de Tusi y
 * el recorrido (el átomo con `sub` -1 o el sub-nivel desde 0) eran lugares de la molécula: ya no se
 * escriben (ADR 0021), pero una partida vieja los puede traer y se leen para no perderla.
 */
export type Punto =
  | { readonly lugar: 'prologo'; readonly linea: string }
  | { readonly lugar: 'viaje' }
  | { readonly lugar: 'construccion' }
  | { readonly lugar: 'recorrido'; readonly concepto: number; readonly sub: number };

export const PARTIDA_VACIA: Partida = {
  establecidos: [],
  cinematicas: [],
  prologo: false,
  punto: null,
  viaje: null,
  compradas: [],
  equipo: SIN_PIEZAS,
  viajes: [],
  construido: SIN_CONSTRUIR,
};

/**
 * Lee una partida guardada. `subPorConcepto[c]` es la cantidad de sub-niveles del concepto `c`:
 * es lo que dice qué ids son posibles, así una partida vieja de cuando había otros sub-niveles no
 * deja marcas en lugares que ya no existen.
 */
export function leerPartida(crudo: string | null, subPorConcepto: readonly number[]): Partida {
  if (!crudo) return PARTIDA_VACIA;
  let dato: unknown;
  try {
    dato = JSON.parse(crudo);
  } catch {
    return PARTIDA_VACIA;
  }
  if (!esObjeto(dato)) return PARTIDA_VACIA;
  const v = dato['v'];
  // `hasOwn`: un `v` como "constructor" no puede colarse como migración.
  const migrar =
    v === VERSION
      ? (l: Lugar): Lugar | null => l
      : typeof v === 'number' && Object.hasOwn(MIGRACIONES, v)
        ? MIGRACIONES[v]
        : null;
  if (!migrar) return PARTIDA_VACIA;

  const establecidos = new Set<string>();
  for (const guardado of arreglo(dato['establecidos'])) {
    if (typeof guardado !== 'string') continue;
    const leido = parsearId(guardado);
    const par = leido && migrar(leido);
    if (par && par.sub < (subPorConcepto[par.concepto] ?? 0))
      establecidos.add(idDe(par.concepto, par.sub));
  }

  const cinematicas = new Set<number>();
  for (const n of arreglo(dato['cinematicas'])) {
    if (
      Number.isInteger(n) &&
      (n as number) >= CINEMATICAS.primera &&
      (n as number) <= CINEMATICAS.ultima
    ) {
      cinematicas.add(n as number);
    }
  }

  const prologo = dato['prologo'] === true;
  const sinElManual = prologo && v !== VERSION;
  const ganadas = pagoDe([...establecidos]);
  const compradas = leerCompradas(dato['compradas'], ganadas);
  return {
    establecidos: [...establecidos].sort(compararIds),
    cinematicas: [...cinematicas].sort((a, b) => a - b),
    prologo: prologo && !sinElManual,
    punto: sinElManual ? DESDE_EL_MANUAL : leerPunto(dato['punto'], subPorConcepto, migrar),
    viaje: leerViaje(dato['viaje'], subPorConcepto, migrar),
    compradas,
    equipo: leerEquipo(dato['equipo'], compradas),
    viajes: leerViajes(dato['viajes']),
    construido: leerConstruido(dato['construido'], ganadas - costoDe(compradas)),
  };
}

/**
 * Un punto que no encaja con la forma de hoy se descarta: retomar en un lugar que ya no existe
 * dejaría la historia en el vacío, y empezar del principio no rompe nada. Si una migración corre
 * conceptos o sub-niveles, el punto del recorrido se traduce igual que sus ids.
 */
function leerPunto(
  dato: unknown,
  subPorConcepto: readonly number[],
  migrar: (l: Lugar) => Lugar | null,
): Punto | null {
  if (!esObjeto(dato)) return null;
  const lugar = dato['lugar'];
  if (lugar === 'construccion' || lugar === 'viaje') return { lugar };
  if (lugar === 'prologo') {
    const linea = dato['linea'];
    return typeof linea === 'string' && /^[a-z0-9-]+$/.test(linea) ? { lugar, linea } : null;
  }
  if (lugar === 'recorrido') {
    const concepto = dato['concepto'];
    const sub = dato['sub'];
    if (!Number.isInteger(concepto) || !Number.isInteger(sub)) return null;
    const l = migrar({ concepto: concepto as number, sub: sub as number });
    if (!l) return null;
    const { concepto: c, sub: s } = l;
    if (c < 0 || c >= subPorConcepto.length || s < -1 || s >= subPorConcepto[c]) return null;
    return { lugar, concepto: c, sub: s };
  }
  return null;
}

/** Lo mismo para el viaje: la página -1 (la cinemática) existe en todo concepto, y en el cierre. */
function leerViaje(
  dato: unknown,
  subPorConcepto: readonly number[],
  migrar: (l: Lugar) => Lugar | null,
): LugarDelViaje | null {
  if (!esObjeto(dato)) return null;
  const concepto = dato['concepto'];
  const pagina = dato['pagina'];
  if (!Number.isInteger(concepto) || !Number.isInteger(pagina)) return null;
  const l = migrar({ concepto: concepto as number, sub: pagina as number });
  if (!l) return null;
  const { concepto: c, sub: p } = l;
  if (c === subPorConcepto.length && (p === -1 || p === 0)) return { concepto: c, pagina: p };
  if (c < 0 || c >= subPorConcepto.length || p < -1 || p >= subPorConcepto[c]) return null;
  return { concepto: c, pagina: p };
}

export function conViaje(partida: Partida, viaje: LugarDelViaje | null): Partida {
  const antes = partida.viaje;
  const igual =
    antes === null || viaje === null
      ? antes === viaje
      : antes.concepto === viaje.concepto && antes.pagina === viaje.pagina;
  return igual ? partida : { ...partida, viaje };
}

export function mismoPunto(a: Punto | null, b: Punto | null): boolean {
  if (a === null || b === null) return a === b;
  if (a.lugar === 'prologo' && b.lugar === 'prologo') return a.linea === b.linea;
  if (a.lugar === 'recorrido' && b.lugar === 'recorrido')
    return a.concepto === b.concepto && a.sub === b.sub;
  return a.lugar === b.lugar;
}

export function conPunto(partida: Partida, punto: Punto | null): Partida {
  return mismoPunto(partida.punto, punto) ? partida : { ...partida, punto };
}

export function escribirPartida(partida: Partida): string {
  return JSON.stringify({ v: VERSION, ...partida });
}

export function idDe(concepto: number, sub: number): string {
  return `${concepto}/${sub}`;
}

export function conEstablecido(partida: Partida, concepto: number, sub: number): Partida {
  const id = idDe(concepto, sub);
  if (partida.establecidos.includes(id)) return partida;
  return { ...partida, establecidos: [...partida.establecidos, id].sort(compararIds) };
}

export function conCinematica(partida: Partida, capitulo: number): Partida {
  if (partida.cinematicas.includes(capitulo)) return partida;
  return { ...partida, cinematicas: [...partida.cinematicas, capitulo].sort((a, b) => a - b) };
}

export function conPrologo(partida: Partida): Partida {
  return partida.prologo ? partida : { ...partida, prologo: true };
}

/** Leaves the base for a chapter's planet. A trip is paid once: coming back and leaving again is free. */
export function conViajePagado(partida: Partida, capitulo: number): Partida {
  if (pasajeA(capitulo) === 0 || partida.viajes.includes(capitulo)) return partida;
  return { ...partida, viajes: [...partida.viajes, capitulo].sort((a, b) => a - b) };
}

/**
 * A coin per challenge solved, once: solving it again or skipping it pays nothing (ADR 0039). A
 * building with all its parts pays for them again (ADR 0045), and twice (ADR 0048).
 */
function pagoDe(establecidos: readonly string[]): number {
  return establecidos.length + pagoDeLasObras(establecidos);
}

export function monedasGanadas(partida: Partida): number {
  return pagoDe(partida.establecidos);
}

export function monedasGastadas(partida: Partida): number {
  return (
    costoDe(partida.compradas) +
    costoDeLosViajes(partida.viajes) +
    costoDeLoConstruido(partida.construido)
  );
}

/** Below zero is what is owed: a trip never waits for the coins (ADR 0045). */
export function saldoDe(partida: Partida): number {
  return monedasGanadas(partida) - monedasGastadas(partida);
}

/**
 * Conceptos con al menos un sub-nivel establecido: alcanza con entender un tramo, no hace falta
 * completarlo.
 */
export function conceptosEstablecidos(partida: Partida): ReadonlySet<number> {
  const conceptos = new Set<number>();
  for (const id of partida.establecidos) {
    const par = parsearId(id);
    if (par) conceptos.add(par.concepto);
  }
  return conceptos;
}

/**
 * Lee y escribe contra un almacén real. En modo privado, con cuota llena o con el almacenamiento
 * bloqueado, `localStorage` tira al leer o al escribir: se juega igual, solo que sin guardar.
 */
export function cargarPartida(
  almacen: Pick<Storage, 'getItem'> | null,
  subPorConcepto: readonly number[],
): Partida {
  try {
    return leerPartida(almacen?.getItem(CLAVE_PARTIDA) ?? null, subPorConcepto);
  } catch {
    return PARTIDA_VACIA;
  }
}

/**
 * Only what the ships wear, for whoever draws them without knowing the shape of the journey (the
 * practice opens on its own URL). What was paid for is checked when the game itself is loaded.
 */
export function equipoGuardado(almacen: Pick<Storage, 'getItem'> | null): Equipo {
  try {
    const dato: unknown = JSON.parse(almacen?.getItem(CLAVE_PARTIDA) ?? 'null');
    if (!esObjeto(dato)) return SIN_PIEZAS;
    return leerEquipo(dato['equipo'], leerCompradas(dato['compradas'], Infinity));
  } catch {
    return SIN_PIEZAS;
  }
}

export function guardarPartida(
  almacen: Pick<Storage, 'setItem'> | null,
  partida: Partida,
): boolean {
  try {
    almacen?.setItem(CLAVE_PARTIDA, escribirPartida(partida));
    return almacen !== null;
  } catch {
    return false;
  }
}

/** El almacén del navegador, o `null` si ni siquiera se puede tocar la propiedad. */
export function almacenDelNavegador(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function parsearId(id: string): { concepto: number; sub: number } | null {
  const partes = /^(\d{1,2})\/(\d{1,2})$/.exec(id);
  if (!partes) return null;
  return { concepto: Number(partes[1]), sub: Number(partes[2]) };
}

function compararIds(a: string, b: string): number {
  const pa = parsearId(a);
  const pb = parsearId(b);
  if (!pa || !pb) return a.localeCompare(b);
  return pa.concepto - pb.concepto || pa.sub - pb.sub;
}

function esObjeto(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function arreglo(v: unknown): readonly unknown[] {
  return Array.isArray(v) ? v : [];
}
