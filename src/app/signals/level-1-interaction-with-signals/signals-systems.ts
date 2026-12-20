import { ManipulableChallenge, SystemState } from '../../libs/manipulable-challenge';

/**
 * Sistemas del nivel 1: qué es un signal y cómo se lo toca. Los errores que usan de contraste son
 * los que de verdad comete alguien que recién llega: leer sin llamar, escribir a partir de la
 * función en vez del valor, y exponer un writable donde correspondía solo lectura.
 *
 * In the story each one is Remache's old habit, and the money of the society of the stranded is
 * what they count (docs/historia/propuesta-la-sociedad.md).
 */

const K = 'perilla';
/** 1/6 · What Remache had saved, and what she charges for fixing an engine. */
const AHORROS = 10;
const COBRO = 3;
const knob = (label: string, positions = 2) => [{ id: K, positions, label }];

/** 1/1 · una variable común cambia sin avisarle a nadie. */
export const PLAIN_VARIABLE_SYSTEM: ManipulableChallenge = {
  knobs: knob('guardar el valor en una variable o en un signal'),
  gauges: [
    { id: 'cambios', label: 'pagos' },
    { id: 'avisos', label: 'avisos' },
  ],
  action: 'pagar uno',
  start: { cambios: 0, avisos: 0 },
  code: (k) => [
    k[K] === 1
      ? { text: 'const monedas = signal(0);', knob: K }
      : { text: 'let monedas = 0;', knob: K },
    { text: '' },
    { text: k[K] === 1 ? 'monedas.set(monedas() + 1);' : 'monedas = monedas + 1;' },
  ],
  settle: (s: SystemState) => ({
    cambios: s.actions,
    avisos: s.knobs[K] === 1 ? s.actions : 0,
  }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['avisos'] === s.values['cambios'],
};

/** 1/2 · un signal es un envoltorio que avisa a sus consumidores. */
export const WHAT_IS_SIGNAL_SYSTEM: ManipulableChallenge = {
  knobs: knob('que el tablero lea la caja o una copia'),
  gauges: [{ id: 'enterados', label: 'tablero enterado' }],
  action: 'pagar uno',
  start: { enterados: 0 },
  code: (k) => [
    { text: 'const monedas = signal(0);' },
    { text: '' },
    { text: 'effect(() => {' },
    k[K] === 1
      ? { text: '  tablero(monedas());', knob: K }
      : { text: '  tablero(copia);', knob: K },
    { text: '});' },
  ],
  settle: (s: SystemState) => ({ enterados: s.knobs[K] === 1 ? s.actions : 0 }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['enterados'] === s.actions,
};

/** 1/3 · no todos los signals se pueden escribir. */
export const SIGNAL_TYPES_SYSTEM: ManipulableChallenge = {
  knobs: knob('cambiar de qué tipo es el signal'),
  gauges: [{ id: 'aceptadas', label: 'escrituras aceptadas' }],
  action: 'escribir',
  start: { aceptadas: 0 },
  code: (k) => [
    k[K] === 1
      ? { text: 'const billetera = signal(0);', knob: K }
      : { text: 'const total = computed(() => cap() + naveB());', knob: K },
    { text: '' },
    { text: k[K] === 1 ? 'billetera.set(10);' : 'total.set(10);' },
  ],
  // Un computed no tiene `.set`: es de solo lectura por construcción.
  settle: (s: SystemState) => ({ aceptadas: s.knobs[K] === 1 ? s.actions : 0 }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['aceptadas'] === s.actions,
};

/** 1/4 · un signal se lee llamándolo. */
export const READ_SIGNAL_SYSTEM: ManipulableChallenge = {
  knobs: knob('leer el signal o pasar la función'),
  gauges: [{ id: 'numero', label: 'el doble' }],
  action: 'contar',
  start: { numero: 0 },
  code: (k) => [
    { text: 'const monedas = signal(7);' },
    { text: '' },
    k[K] === 1
      ? { text: 'const doble = monedas() * 2;', knob: K }
      : { text: 'const doble = monedas * 2;', knob: K },
  ],
  // Multiplying the FUNCTION gives NaN, and the gauge shows it: a 0 read as a value that was read.
  settle: (s: SystemState) => ({ numero: s.actions === 0 ? 0 : s.knobs[K] === 1 ? 14 : NaN }),
  healthy: (s: SystemState) => s.values['numero'] === 14,
};

/** 1/5 · set reemplaza el valor, y el valor anterior se lee. */
export const SET_SIGNAL_SYSTEM: ManipulableChallenge = {
  knobs: knob('cambiar de dónde sale el valor nuevo'),
  gauges: [{ id: 'sumas', label: 'sumas hechas' }],
  action: 'sumar uno',
  start: { sumas: 0 },
  code: (k) => [
    { text: 'const monedas = signal(0);' },
    { text: '' },
    k[K] === 1
      ? { text: 'monedas.set(monedas() + 1);', knob: K }
      : { text: 'monedas.set(monedas + 1);', knob: K },
  ],
  // The function plus 1 is a text, not a number: nothing gets added. That is why the gauge counts
  // additions and not the value, which never was the 0 it used to show.
  settle: (s: SystemState) => ({ sumas: s.knobs[K] === 1 ? s.actions : 0 }),
  healthy: (s: SystemState) => s.actions >= 2 && s.values['sumas'] === s.actions,
};

/**
 * 1/6 · update calcula el valor nuevo a partir del anterior. The savings start at 10, so `set(3)`
 * shows what it costs: the first payment already wipes them out.
 */
export const UPDATE_SIGNAL_SYSTEM: ManipulableChallenge = {
  knobs: knob('escribir un valor fijo o derivarlo del anterior'),
  gauges: [{ id: 'valor', label: 'ahorros' }],
  action: 'cobrar 3',
  start: { valor: AHORROS },
  code: (k) => [
    { text: `const monedas = signal(${AHORROS});` },
    { text: '' },
    k[K] === 1
      ? { text: `monedas.update((m) => m + ${COBRO});`, knob: K }
      : { text: `monedas.set(${COBRO});`, knob: K },
  ],
  // Con `set(3)` los ahorros quedan clavados en 3 por más veces que se cobre.
  settle: (s: SystemState) => ({
    valor: s.actions === 0 ? AHORROS : s.knobs[K] === 1 ? AHORROS + COBRO * s.actions : COBRO,
  }),
  healthy: (s: SystemState) => s.actions >= 2 && s.values['valor'] === AHORROS + COBRO * s.actions,
};

/** 1/7 · asReadonly cierra la escritura desde afuera. */
export const READONLY_SIGNAL_SYSTEM: ManipulableChallenge = {
  knobs: knob('exponer el signal crudo o su vista de solo lectura'),
  gauges: [{ id: 'ajenas', label: 'falsificaciones' }],
  action: 'darse mil desde afuera',
  start: { ajenas: 0 },
  code: (k) => [
    { text: 'private readonly _monedas = signal(0);' },
    { text: '' },
    k[K] === 1
      ? { text: 'readonly monedas = this._monedas.asReadonly();', knob: K }
      : { text: 'readonly monedas = this._monedas;', knob: K },
  ],
  settle: (s: SystemState) => ({ ajenas: s.knobs[K] === 1 ? 0 : s.actions }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['ajenas'] === 0,
};
