import { ManipulableChallenge, SystemState } from '../../libs/manipulable-challenge';

/**
 * Sistemas del nivel 8: agarrar pedazos de la propia pantalla. El hilo de los cuatro es que una
 * query también es un signal, así que guardarse el resultado una vez es exactamente el error que
 * las queries como signals vinieron a borrar.
 */

const K = 'perilla';
const knob = (label: string, positions = 2) => [{ id: K, positions, label }];

/** 8/1 · el viewChild no existe todavía cuando se construye el componente. */
export const VIEW_CHILD_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`leer la query al construir o después del render`),
  gauges: [{ id: 'encontrado', label: $localize`encontrado` }],
  action: $localize`montar`,
  start: { encontrado: 0 },
  code: (k) => [
    { text: $localize`readonly caja = viewChild<ElementRef<HTMLElement>>("caja");` },
    { text: '' },
    k[K] === 1
      ? { text: $localize`afterRenderEffect({ read: () => medir(this.caja()) });`, knob: K }
      : { text: $localize`const alto = this.caja()!.nativeElement.offsetHeight;`, knob: K },
  ],
  // En el constructor la vista no se creó: la query devuelve undefined.
  settle: (s: SystemState) => ({ encontrado: s.actions > 0 && s.knobs[K] === 1 ? 1 : 0 }),
  healthy: (s: SystemState) => s.values['encontrado'] === 1,
};

/** 8/2 · untracked lee sin quedar suscripto. */
export const RXJS_INTEROP_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`leer el signal auxiliar suscribiéndose o no`),
  gauges: [{ id: 'sobrantes', label: $localize`corridas sobrantes` }],
  action: $localize`cambiar el auxiliar`,
  start: { sobrantes: 0 },
  code: (k) => [
    { text: 'effect(() => {' },
    { text: $localize`  const q = consulta();` },
    k[K] === 1
      ? { text: $localize`  enviar(q, untracked(pagina));`, knob: K }
      : { text: $localize`  enviar(q, pagina());`, knob: K },
    { text: '});' },
  ],
  settle: (s: SystemState) => ({ sobrantes: s.knobs[K] === 1 ? 0 : s.actions }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['sobrantes'] === 0,
};

/**
 * 8/3 · viewChildren updates itself when the list grows. The copy is a field, so it is read while
 * the component is built: there are no rows yet, the same empty query as 8/1.
 */
export const VIEW_CHILDREN_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`copiar la lista una vez o leer la query`),
  gauges: [
    { id: 'vistos', label: $localize`vistos` },
    { id: 'reales', label: $localize`reales` },
  ],
  action: $localize`agregar una fila`,
  start: { vistos: 0, reales: 3 },
  code: (k) => [
    { text: $localize`readonly filas = viewChildren<ElementRef<HTMLElement>>("fila");` },
    { text: '' },
    k[K] === 1
      ? { text: $localize`readonly total = computed(() => this.filas().length);`, knob: K }
      : { text: $localize`readonly total = this.filas().length;`, knob: K },
  ],
  settle: (s: SystemState) => ({
    vistos: s.knobs[K] === 1 ? 3 + s.actions : 0,
    reales: 3 + s.actions,
  }),
  healthy: (s: SystemState) => s.actions > 0 && s.values['vistos'] === s.values['reales'],
};

/** 8/4 · lo que proyecta el padre no está en la vista del hijo. */
export const CONTENT_QUERY_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`buscar en la vista propia o en lo proyectado`),
  gauges: [{ id: 'encontrados', label: $localize`encontrados` }],
  action: $localize`proyectar dos items`,
  start: { encontrados: 0 },
  code: (k) => [
    { text: $localize`// el padre proyecta <app-item> con ng-content` },
    { text: '' },
    k[K] === 1
      ? { text: 'readonly items = contentChildren(ItemComponent);', knob: K }
      : { text: 'readonly items = viewChildren(ItemComponent);', knob: K },
  ],
  settle: (s: SystemState) => ({ encontrados: s.actions > 0 && s.knobs[K] === 1 ? 2 : 0 }),
  healthy: (s: SystemState) => s.values['encontrados'] === 2,
};
