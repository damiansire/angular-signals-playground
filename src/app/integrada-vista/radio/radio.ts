import { DestroyRef, computed, inject, signal, type Signal } from '@angular/core';
import { sonido } from '../../libs/sonido';
import { musicaDeFondo, type EnLaRadio } from '../musica-de-fondo';

/**
 * Angie's radio, the logic every scene shares: each scene draws its own button in its own bar, next
 * to the sound switch (ADR 0032). A fixed chip in a corner covered "← Anterior", Angie's hint on a
 * phone lying down and the hill's call, and vanished in the prologue's full screen.
 */
export interface Radio {
  /** What is on, or `null` with the sound off or no music: then no scene shows the radio. */
  readonly enLaRadio: Signal<EnLaRadio | null>;
  /** What a screen reader hears after changing station. */
  readonly anuncio: Signal<string>;
  cambiar(): void;
}

/** The radio's name for screen readers and its tooltip: says what plays, not only which number. */
export function etiquetaDeRadio(r: EnLaRadio): string {
  return $localize`Cambiar la emisora. Suena ${r.indice + 1}:numero: de ${r.total}:total:: ${r.nombre}:nombre:`;
}

/** Call from an injection context: it follows the sound switch until the scene goes away. */
export function crearRadio(): Radio {
  const musica = musicaDeFondo();
  const conSonido = signal(sonido().activo());
  inject(DestroyRef).onDestroy(sonido().alCambiar((activo) => conSonido.set(activo)));
  const anuncio = signal('');
  return {
    enLaRadio: computed(() => (conSonido() ? musica.enLaRadio() : null)),
    anuncio: anuncio.asReadonly(),
    cambiar() {
      sonido().desbloquear();
      musica.cambiarEmisora();
      const r = musica.enLaRadio();
      if (r) anuncio.set($localize`Suena: ${r.nombre}:nombre:`);
    },
  };
}

/** Set once the player has really seen the hint about the radio: then it does not come back. */
export const CLAVE_AVISO_RADIO = 'signals-radio-aviso';

export function avisoVisto(almacen: Pick<Storage, 'getItem'> | null): boolean {
  try {
    return almacen?.getItem(CLAVE_AVISO_RADIO) === '1';
  } catch {
    return true;
  }
}

export function marcarAvisoVisto(almacen: Pick<Storage, 'setItem'> | null): void {
  try {
    almacen?.setItem(CLAVE_AVISO_RADIO, '1');
  } catch {
    // Without storage the hint may come back next visit; that is harmless.
  }
}
