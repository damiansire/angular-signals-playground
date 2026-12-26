import { costoDeLoConstruido, type Construido } from './lo-construido';
import { saldoDe, type Partida } from './partida';
import { piezaDe, type Equipo, type EquipoDeNave, type IdDePieza, type Parte } from './piezas';

/**
 * What the player does with the coins, in the ships' workshop (ADR 0039) and building on the base (ADR
 * 0048), each one a new saved game. Apart from `partida.ts`, which is in the initial bundle.
 */

/** Buys a piece, if it is not there yet and the balance covers it. */
export function conCompra(partida: Partida, id: IdDePieza): Partida {
  const pieza = piezaDe(id);
  if (!pieza || partida.compradas.includes(id) || pieza.precio > saldoDe(partida)) return partida;
  return { ...partida, compradas: [...partida.compradas, id] };
}

/** The most that what is built can cost: what already stands is paid for. */
export function topeParaConstruir(partida: Partida): number {
  const costo = costoDeLoConstruido(partida.construido);
  return Math.max(costo, costo + saldoDe(partida));
}

/** Leaves the base as it was built. Nothing is built on credit; taking down is always possible. */
export function conConstruido(partida: Partida, construido: Construido): Partida {
  return costoDeLoConstruido(construido) > topeParaConstruir(partida)
    ? partida
    : { ...partida, construido };
}

/** Puts a bought piece on a ship: 0 the captain, 1 Ship A, 2 Ship B. */
export function conPuesta(partida: Partida, nave: number, id: IdDePieza): Partida {
  if (!partida.compradas.includes(id)) return partida;
  return { ...partida, equipo: conNave(partida.equipo, nave, (n) => conPieza(n, id)) };
}

/** Back to the factory part. */
export function conParteDeFabrica(partida: Partida, nave: number, parte: Parte): Partida {
  return { ...partida, equipo: conNave(partida.equipo, nave, (n) => sinPieza(n, parte)) };
}

function conNave(equipo: Equipo, cual: number, f: (n: EquipoDeNave) => EquipoDeNave): Equipo {
  const [cap, a, b] = equipo;
  return [cual === 0 ? f(cap) : cap, cual === 1 ? f(a) : a, cual === 2 ? f(b) : b];
}

/** The same ship with that piece on, instead of whatever it had on that part. */
export function conPieza(nave: EquipoDeNave, id: IdDePieza): EquipoDeNave {
  const pieza = piezaDe(id);
  return pieza ? { ...nave, [pieza.parte]: pieza.id } : nave;
}

/** The same ship with the factory part back. */
export function sinPieza(nave: EquipoDeNave, parte: Parte): EquipoDeNave {
  return Object.fromEntries(Object.entries(nave).filter(([p]) => p !== parte));
}
