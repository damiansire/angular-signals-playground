import { ManipulableChallenge, SystemState } from '../../libs/manipulable-challenge';

/**
 * Sistemas del nivel 9: el momento después del render. Medir el DOM antes de que Angular le
 * aplique el cambio devuelve el valor viejo sin avisar, que es peor que un error: el código
 * parece andar.
 */

const K = 'perilla';
const knob = (label: string, positions = 2) => [{ id: K, positions, label }];

/** 9/1 · medir en un effect lee el DOM del render anterior. */
export const AFTER_RENDER_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`medir en el effect o después del render`),
  gauges: [
    { id: 'medido', label: $localize`alto medido` },
    { id: 'real', label: $localize`alto real` },
  ],
  action: $localize`sumar una fila`,
  start: { medido: 200, real: 200 },
  code: (k) => [
    k[K] === 1
      ? { text: 'afterRenderEffect({ read: () => {', knob: K }
      : { text: 'effect(() => {', knob: K },
    { text: $localize`  filas(); // re-mide al crecer` },
    { text: $localize`  const alto = panel().nativeElement.offsetHeight;` },
    { text: $localize`  acomodar(alto);` },
    k[K] === 1 ? { text: '} });' } : { text: '});' },
  ],
  // offsetHeight no miente: fuerza el layout y da el alto de lo que HAY en el DOM. El problema
  // es cuándo: effect corre antes de que Angular renderice la fila nueva, así que mide el panel
  // del render anterior y queda siempre una fila atrás.
  settle: (s: SystemState) => {
    const real = 200 + 40 * s.actions;
    const atrasado = s.actions > 0 && s.knobs[K] !== 1;
    return { medido: atrasado ? real - 40 : real, real };
  },
  healthy: (s: SystemState) => s.actions > 0 && s.values['medido'] === s.values['real'],
};

/** 9/2 · sin limpieza, cada corrida deja su listener colgado. */
export const ON_CLEANUP_SYSTEM: ManipulableChallenge = {
  knobs: knob($localize`registrar la limpieza del listener o no`),
  gauges: [
    { id: 'vivos', label: $localize`listeners vivos` },
    { id: 'esperado', label: $localize`esperado` },
  ],
  action: $localize`cambiar de panel`,
  start: { vivos: 1, esperado: 1 },
  code: (k) => [
    { text: 'afterRenderEffect({ read: (onCleanup) => {' },
    { text: $localize`  const off = escuchar(panel());` },
    k[K] === 1
      ? { text: '  onCleanup(off);', knob: K }
      : { text: $localize`  // el listener queda`, knob: K },
    { text: '} });' },
  ],
  settle: (s: SystemState) => ({
    vivos: s.knobs[K] === 1 ? 1 : s.actions + 1,
    esperado: 1,
  }),
  healthy: (s: SystemState) => s.actions >= 2 && s.values['vivos'] === s.values['esperado'],
};
