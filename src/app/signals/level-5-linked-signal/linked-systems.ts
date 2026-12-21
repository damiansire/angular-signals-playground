import { ManipulableChallenge, SystemState } from '../../libs/manipulable-challenge';

/**
 * Sistemas del nivel 5: estado editable que igual sigue a una fuente. El contraste es contra las
 * dos salidas fáciles y equivocadas, un `signal` suelto que queda viejo, y un `computed` que no
 * te deja tocar nada.
 */

const K = 'perilla';
const knob = (label: string, positions = 2) => [{ id: K, positions, label }];

/** 5/1 · un signal suelto no se entera de que su fuente cambió. */
export const LINKED_BASIC_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`atar el estado a la fuente o dejarlo suelto`),
  gauges: [{ id: 'invalidas', label: $localize`selecciones inválidas` }],
  action: $localize`cambiar de categoría`,
  start: { invalidas: 0 },
  code: (k) => [
    { text: $localize`const categoria = signal("bebidas");` },
    { text: '' },
    k[K] === 1
      ? { text: $localize`const elegido = linkedSignal(() => primero(categoria()));`, knob: K }
      : { text: $localize`const elegido = signal(primero(categoria()));`, knob: K },
  ],
  // El signal suelto se inicializa una vez y queda apuntando a un item de la categoría vieja.
  settle: (s: SystemState) => ({ invalidas: s.actions > 0 && s.knobs[K] !== 1 ? s.actions : 0 }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['invalidas'] === 0,
};

/** 5/2 · con source y computation, lo que sigue siendo válido se conserva. */
export const LINKED_SOURCE_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`descartar siempre o conservar lo que sigue valiendo`),
  gauges: [{ id: 'perdidas', label: $localize`selecciones perdidas` }],
  action: $localize`recargar la lista`,
  start: { perdidas: 0 },
  code: (k) => [
    { text: $localize`const elegido = linkedSignal({` },
    { text: '  source: items,' },
    k[K] === 1
      ? { text: '  computation: (l, p) => l.includes(p?.value) ? p.value : l[0],', knob: K }
      : { text: '  computation: (l) => l[0],', knob: K },
    { text: '});' },
  ],
  settle: (s: SystemState) => ({ perdidas: s.knobs[K] === 1 ? 0 : s.actions }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['perdidas'] === 0,
};
