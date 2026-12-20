import { effect, inject, InjectionToken, type WritableSignal } from '@angular/core';

/**
 * Where a page of the journey says what to touch next, as a selector inside the page: the journey
 * sheet points the manual's hand at it (J9, ADR 0043). `null` once there is nothing left to show.
 * Only the sheet provides it; anywhere else (a test, a page mounted alone) nobody listens.
 */
export const GUIA_DE_LA_PAGINA = new InjectionToken<WritableSignal<string | null>>(
  'GUIA_DE_LA_PAGINA',
);

/** In a page's constructor: keeps the sheet told what to touch next, for as long as the page lives. */
export function guiarConLaMano(guia: () => string | null): void {
  const destino = inject(GUIA_DE_LA_PAGINA, { optional: true });
  if (destino) effect(() => destino.set(guia()));
}
