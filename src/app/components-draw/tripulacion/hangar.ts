import { signal, untracked } from '@angular/core';
import { almacenDelNavegador, equipoGuardado } from '../../libs/partida';
import { SIN_PIEZAS, type Equipo, type EquipoDeNave, type IdDePieza } from '../../libs/piezas';

/** How a piece is drawn (see `piezas-de-nave.ts`). */
export type DibujanteDePiezas = (
  padre: SVGGElement,
  id: IdDePieza,
  defs: SVGDefsElement,
  prefijo: string,
) => void;

/**
 * What the crew's ships wear, for everyone who draws them: the journey, the cinematics, the
 * portraits and the practice. The pieces' drawings come in their own chunk, asked for only when a
 * ship wears one: most visits never need them. Until they arrive, or if they never do, the ships
 * look as they left the factory.
 */
const puesto = signal<Equipo>(SIN_PIEZAS);
export const equipoDeLaTripulacion = puesto.asReadonly();
let dibujante: DibujanteDePiezas | null = null;
let pedido = 0;

/** Whoever already has the drawings (the workshop) leaves them here for the ships. */
export function traerDibujos(dibujar: DibujanteDePiezas): void {
  dibujante = dibujar;
}

export function vestirLasNaves(equipo: Equipo): void {
  const este = ++pedido;
  if (dibujante || equipo.every((nave) => Object.keys(nave).length === 0)) {
    puesto.set(equipo);
    return;
  }
  import('./piezas-de-nave').then(
    (m) => {
      traerDibujos(m.dibujarPieza);
      if (este === pedido) puesto.set(equipo);
    },
    () => undefined,
  );
}

/** What ship `i` wears right now. The explorer (3) always comes as she is (ADR 0039). */
export function loQueLleva(i: number): EquipoDeNave {
  return untracked(puesto)[i] ?? {};
}

export const dibujarPieza: DibujanteDePiezas = (...args) => dibujante?.(...args);

// The practice opens on its own URL, without the view that owns the saved game.
vestirLasNaves(equipoGuardado(almacenDelNavegador()));
