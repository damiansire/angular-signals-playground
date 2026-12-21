import { ManipulableChallenge, SystemState } from '../../libs/manipulable-challenge';

/**
 * Sistemas del nivel 2: derivar. Los tres muestran lo mismo desde ángulos distintos, que un
 * computed no es azúcar sintáctica sino una promesa: se mantiene al día solo, sabe de qué depende
 * en cada corrida, y no trabaja si nadie lo mira.
 *
 * In the story it is the market network: what is broken is Remache's habit of writing down, reading
 * everything just in case, and counting again whenever someone asks.
 */

const K = 'perilla';
const knob = (label: string, positions = 2) => [{ id: K, positions, label }];

/** 2/1 · un derivado a mano se desincroniza; un computed no puede. */
export const COMPUTED_BASIC_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`derivar a mano o con computed`),
  gauges: [{ id: 'desfasado', label: $localize`desfasado` }],
  action: $localize`cambiar el precio`,
  start: { desfasado: 0 },
  code: (k) => [
    { text: $localize`const precio = signal(5);` },
    { text: '' },
    k[K] === 1
      ? { text: $localize`const conFlete = computed(() => precio() + 2);`, knob: K }
      : { text: $localize`let conFlete = precio() + 2;`, knob: K },
  ],
  // El derivado a mano guarda un número viejo: nadie lo vuelve a calcular.
  settle: (s: SystemState) => ({ desfasado: s.actions > 0 && s.knobs[K] !== 1 ? 1 : 0 }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['desfasado'] === 0,
};

/** 2/2 · las dependencias son las que se LEEN en cada corrida, no las que están escritas. */
export const COMPUTED_DYNAMIC_DEPS_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`leer los dos peajes o solo el de la ruta`),
  gauges: [{ id: 'recalculos', label: $localize`recálculos` }],
  action: $localize`subir el otro peaje`,
  start: { recalculos: 0 },
  code: (k) => [
    { text: $localize`const envio = computed(() => {` },
    k[K] === 1
      ? { text: $localize`  return ruta() === "A" ? peajeA() : peajeB();`, knob: K }
      : { text: $localize`  const [a, b] = [peajeA(), peajeB()];`, knob: K },
    { text: $localize`  return ruta() === "A" ? a : b;`, dead: k[K] === 1 },
    { text: '});' },
  ],
  // Leyendo las dos siempre, el computed se despierta por una rama que ni siquiera usa.
  settle: (s: SystemState) => ({ recalculos: s.knobs[K] === 1 ? 0 : s.actions }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['recalculos'] === 0,
};

/** 2/3 · perezoso y memoizado: no corre si nadie mira, y no repite si nada cambió. */
export const COMPUTED_MEMO_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`usar una función o un computed`),
  gauges: [{ id: 'ejecuciones', label: $localize`recuentos` }],
  action: $localize`mirar el tablero`,
  start: { ejecuciones: 0 },
  code: (k) => [
    { text: $localize`const carga = signal(cargarLaRed());` },
    { text: '' },
    k[K] === 1
      ? { text: $localize`const cuenta = computed(() => recontar(carga()));`, knob: K }
      : { text: $localize`const cuenta = () => recontar(carga());`, knob: K },
  ],
  // La función corre entera en cada lectura; el computed guarda lo que ya resolvió.
  settle: (s: SystemState) => ({
    ejecuciones: s.knobs[K] === 1 ? Math.min(s.actions, 1) : s.actions,
  }),
  healthy: (s: SystemState) => s.actions >= 3 && s.values['ejecuciones'] === 1,
};
