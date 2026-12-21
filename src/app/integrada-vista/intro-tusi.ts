import { sonido } from '../libs/sonido';

/**
 * The hill's start screen: the "Entrar" button, its sound toggle and the overlay that covers the
 * journey until the player enters. Entering is the click the browser demands before anything may
 * sound, so audio is unlocked here. Imperative; returns its cleanup.
 *
 * The module and its classes keep the `tusi` name from the old self-building landing, which was
 * removed: the overlay is all that survived of it.
 */
export interface IntroTusiOptions {
  /**
   * Runs once the overlay closes: the view opens the prologue or resumes the journey. If it returns
   * a promise, the hill stays drawn until it settles: the film that follows covers it first.
   */
  readonly alEntrar?: () => void | Promise<void>;
  /**
   * The start screen's exit. Runs between the click and `alEntrar`: audio is already unlocked
   * (that has to happen inside the click) and the overlay waits for it to finish.
   */
  readonly despedida?: () => Promise<void>;
}

/** What the overlay offers whoever mounts it: close it, and tell it whether it is in view. */
export interface IntroTusiHandle {
  dispose: () => void;
  /** Called by the view, which knows when the journey covers the whole hill. */
  setVisible: (visible: boolean) => void;
  /**
   * Enters without the hill's exit: with a saved game to resume, the notice's tap already was the
   * gesture that lets sound play (ADR 0015).
   */
  entrarSinDespedida: () => void;
}

export function initIntroTusi(host: HTMLElement, options: IntroTusiOptions = {}): IntroTusiHandle {
  const overlay = host.querySelector<HTMLElement>('.tusi__overlay');
  // Fail loudly: a no-op left the overlay covering the journey with nothing pointing at why.
  if (!overlay) throw new Error('intro-tusi: falta .tusi__overlay en el host');
  const introEl = host.querySelector<HTMLElement>('.intro');
  const ovSoundBtn = overlay.querySelector<HTMLButtonElement>('[data-role="ov-sound"]');
  const ovSoundTxt = overlay.querySelector<HTMLElement>('.tusi__ov-sound-txt');
  const entrarBtn = overlay.querySelector<HTMLButtonElement>('[data-role="entrar"]');

  let visible = true;
  /** Already entered: entering again does nothing. */
  let picked = false;
  /** So an exit that finishes after unmounting does not open anything. */
  let cerrado = false;

  function refreshOvSound(): void {
    if (!ovSoundBtn) return;
    const soundOn = sonido().activo();
    ovSoundBtn.setAttribute('aria-pressed', String(soundOn));
    ovSoundBtn.setAttribute(
      'aria-label',
      soundOn
        ? $localize`Silenciar el sonido de la intro`
        : $localize`Activar el sonido de la intro`,
    );
    if (ovSoundTxt) {
      ovSoundTxt.textContent = soundOn
        ? $localize`Sonido activado · toca para silenciar`
        : $localize`Sonido silenciado · toca para activar`;
    }
  }
  /**
   * The preference is global, the same one the prologue's sound button toggles. The click is the
   * gesture the browser demands, so turning it on also unlocks audio.
   */
  function toggleSound(): void {
    if (sonido().alternar()) sonido().desbloquear();
  }
  ovSoundBtn?.addEventListener('click', toggleSound);
  const dejarDeOirSonido = sonido().alCambiar(refreshOvSound);

  function start(): void {
    if (picked) return;
    picked = true;
    // Some browsers only accept unlocking inside the click itself, before the exit animation.
    if (sonido().activo()) sonido().desbloquear();
    if (!options.despedida) {
      entrar();
      return;
    }
    // While the exit plays the overlay stays touchable (Angie's thoughts pass with a tap), but
    // entering again is closed by `picked`.
    void options.despedida().then(() => {
      if (!cerrado) entrar();
    });
  }
  function entrar(): void {
    const tapada = options.alEntrar?.();
    // `.gone` only turns off opacity and pointer-events: without `inert` its buttons stay in the
    // tab order and the a11y tree, invisible but reachable.
    overlay!.inert = true;
    const irse = (): void => overlay!.classList.add('gone');
    // Fading at once, while the film was still being built, showed what lies under the hill: a flat
    // grey in the frames between its last flash and the film.
    if (tapada instanceof Promise) void tapada.finally(irse);
    else irse();
  }
  entrarBtn?.addEventListener('click', start);
  // From the start and not on entering: the preference persists between visits.
  refreshOvSound();

  /** Called by the view when the journey covers the whole hill or leaves it in view again. */
  function aplicarVisibilidad(ahoraVisible: boolean): void {
    if (ahoraVisible === visible) return;
    visible = ahoraVisible;
    // Out of view the overlay would intercept clicks meant for what is on top (a link that opens a
    // page directly, without entering). Only before entering: afterwards `.gone` handles it.
    if (!picked) {
      overlay!.classList.toggle('gone', !visible);
      overlay!.inert = !visible;
    }
    // Fading with opacity does not take the intro out of the tab order nor the a11y tree.
    if (introEl) {
      introEl.inert = !visible;
      introEl.classList.toggle('intro--fuera', !visible);
    }
  }

  return {
    setVisible: aplicarVisibilidad,
    entrarSinDespedida: (): void => {
      if (picked || cerrado) return;
      picked = true;
      entrar();
    },
    dispose: (): void => {
      cerrado = true;
      ovSoundBtn?.removeEventListener('click', toggleSound);
      entrarBtn?.removeEventListener('click', start);
      dejarDeOirSonido();
    },
  };
}
