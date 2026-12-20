import {
  act,
  healthOf,
  startOf,
  turn,
  type Health,
  type SystemState,
} from '../libs/manipulable-challenge';
import type { HuecoDelPrologo, Operador } from './operadores-del-prologo';

/**
 * La ayuda del minijuego de operadores, aparte de sus datos: la vista la usa, y los datos viajan con
 * el prólogo diferido. Importados desde la vista, pasaban el bundle inicial de su presupuesto.
 */

/** Lo que el desafío deja después de cada toque. */
export interface Corrida {
  readonly estado: SystemState;
  readonly salud: Health;
}

/** El operador que está puesto en el hueco con esa posición de la perilla. */
export function operadorEn(hueco: HuecoDelPrologo, estado: SystemState): Operador {
  const linea = hueco.sistema.code(estado.knobs).find((l) => l.knob);
  return linea?.text.trim().match(/^\w+/)?.[0] as Operador;
}

/**
 * La ayuda de la otra nave: solo cuando la corrida ya demostró que el operador no sirve. Antes de
 * accionar no hay nada que explicar, y con el sano tampoco.
 */
export function pistaDe(hueco: HuecoDelPrologo, corrida: Corrida | null): string | null {
  if (!corrida || corrida.salud !== 'broken') return null;
  return hueco.pistas[operadorEn(hueco, corrida.estado)] ?? null;
}

/** Puts an operator in the gap and runs the code once, from the start. */
export function corridaCon(hueco: HuecoDelPrologo, operador: Operador): Corrida {
  const { sistema } = hueco;
  let estado = startOf(sistema);
  for (let i = 0; i < sistema.knobs[0].positions && operadorEn(hueco, estado) !== operador; i++)
    estado = turn(sistema, estado, sistema.knobs[0].id);
  estado = act(sistema, estado);
  return { estado, salud: healthOf(sistema, estado) };
}

/** What happens to one value in the operator: it goes on as `valor`, or it does not pass. */
export type Salida = { readonly pasa: true; readonly valor: unknown } | { readonly pasa: false };

export function loQueSale(
  operador: Operador,
  entra: unknown,
  cuenta: HuecoDelPrologo['cuenta'],
): Salida {
  const da = cuenta(entra);
  if (operador === 'map') return { pasa: true, valor: da };
  return operador === 'tap' || da ? { pasa: true, valor: entra } : { pasa: false };
}

/** The engine's dial goes from 0 to `META_DEL_MOTOR`, which is where it has to be. */
export const META_DEL_MOTOR = 20;
/** With water in the fuel the engine does turn, badly. */
const CON_AGUA = 6;

export function agujaDelMotor({ estado, salud }: Corrida): number {
  if (salud === 'healthy') return META_DEL_MOTOR;
  return estado.values['motor'] ?? (estado.values['agua'] > 0 ? CON_AGUA : 0);
}

/**
 * The pipe in one expression, split around the operator: `velocidad$`, `.pipe(`, operator and the
 * rest. It comes from the challenge's own code, so the two cannot say different things.
 */
export function codigoDelCano(hueco: HuecoDelPrologo): {
  readonly fuente: string;
  readonly resto: string;
} {
  const renglones = hueco.sistema.code(startOf(hueco.sistema).knobs);
  const fuente = renglones[0].text.match(/(\w+\$)\.pipe\(/)?.[1] ?? '';
  const linea = renglones.find((l) => l.knob)?.text.trim() ?? '';
  return { fuente, resto: `${linea.replace(/^\w+/, '').replace(/,$/, '')})` };
}
