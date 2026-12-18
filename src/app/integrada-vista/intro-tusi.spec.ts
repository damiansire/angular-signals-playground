import { sonido } from '../libs/sonido';
import { initIntroTusi } from './intro-tusi';

/**
 * The start screen is the first thing anyone sees. Its contract with the rest: entering closes the
 * overlay and hands over ONCE, and an incomplete markup shows up instead of leaving the app stuck
 * behind an overlay nobody can close.
 */
describe('initIntroTusi', () => {
  const cerrar: (() => void)[] = [];
  const hosts: HTMLElement[] = [];
  /** The sound preference is global and persists between tests: each one leaves it as it was. */
  let sonidoAlEntrar = true;

  beforeEach(() => {
    sonidoAlEntrar = sonido().activo();
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'salida').mockReturnValue(null);
  });

  afterEach(() => {
    cerrar.splice(0).forEach((fn) => fn());
    hosts.splice(0).forEach((h) => h.remove());
    if (sonido().activo() !== sonidoAlEntrar) sonido().alternar(sonidoAlEntrar);
  });

  function hostCompleto(): HTMLElement {
    const host = document.createElement('div');
    host.innerHTML = `
      <div class="intro" id="intro">
        <div class="tusi">
          <div class="tusi__overlay">
            <button data-role="ov-sound" type="button"></button>
            <span class="tusi__ov-sound-txt"></span>
            <button data-role="entrar" type="button"></button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(host);
    hosts.push(host);
    return host;
  }

  function arrancar(despedida?: () => Promise<void>) {
    const host = hostCompleto();
    let entradas = 0;
    const handle = initIntroTusi(host, {
      alEntrar: () => {
        entradas++;
      },
      ...(despedida ? { despedida } : {}),
    });
    cerrar.push(handle.dispose);
    return {
      host,
      handle,
      overlay: host.querySelector<HTMLElement>('.tusi__overlay')!,
      entrar: host.querySelector<HTMLButtonElement>('[data-role="entrar"]')!,
      ovSound: host.querySelector<HTMLButtonElement>('[data-role="ov-sound"]')!,
      ovSoundTxt: host.querySelector<HTMLElement>('.tusi__ov-sound-txt')!,
      entradas: () => entradas,
    };
  }

  it('avisa qué falta en vez de devolver un no-op silencioso', () => {
    const host = document.createElement('div');
    expect(() => initIntroTusi(host)).toThrowError(/falta \.tusi__overlay/);
  });

  describe('entrar', () => {
    it('arranca con el overlay puesto: hay que tocar Entrar', () => {
      const t = arrancar();
      expect(t.overlay.classList.contains('gone')).toBe(false);
      expect(t.entradas()).toBe(0);
    });

    it('cierra el overlay y lo saca del tab-order', () => {
      const t = arrancar();

      t.entrar.click();

      expect(t.overlay.classList.contains('gone')).toBe(true);
      // `.gone` only turns off opacity and pointer-events: without inert the buttons stay tabbable.
      expect(t.overlay.inert).toBe(true);
    });

    it('stays drawn until what comes next covers it, and only then fades', async () => {
      const host = hostCompleto();
      let tapar!: () => void;
      const cerrarIntro = initIntroTusi(host, {
        alEntrar: () => new Promise<void>((ok) => (tapar = ok)),
      });
      cerrar.push(cerrarIntro.dispose);
      const overlay = host.querySelector<HTMLElement>('.tusi__overlay')!;

      host.querySelector<HTMLButtonElement>('[data-role="entrar"]')!.click();

      // Out of reach at once, but still on screen: fading now showed what lies under the hill.
      expect(overlay.inert).toBe(true);
      expect(overlay.classList.contains('gone')).toBe(false);
      tapar();
      await Promise.resolve();
      await Promise.resolve();
      expect(overlay.classList.contains('gone')).toBe(true);
    });

    it('avisa una sola vez aunque se toque Entrar de nuevo', () => {
      const t = arrancar();

      t.entrar.click();
      t.entrar.click();
      t.entrar.click();

      expect(t.entradas()).toBe(1);
    });

    it('entrar sin despedida cierra el overlay una sola vez', () => {
      const t = arrancar();

      t.handle.entrarSinDespedida();
      t.handle.entrarSinDespedida();
      t.entrar.click();

      expect(t.overlay.classList.contains('gone')).toBe(true);
      expect(t.entradas()).toBe(1);
    });
  });

  describe('con despedida', () => {
    it('desbloquea el audio en el click, antes de que termine la salida', () => {
      sonido().alternar(true);
      const t = arrancar(() => new Promise<void>(() => undefined));

      t.entrar.click();

      expect(sonido().desbloquear).toHaveBeenCalled();
    });

    it('el overlay espera a la salida y sigue tocable, pero no se puede volver a entrar', () => {
      let salidas = 0;
      const t = arrancar(() => {
        salidas++;
        return new Promise<void>(() => undefined);
      });

      t.entrar.click();
      t.entrar.click();

      expect(t.overlay.classList.contains('gone')).toBe(false);
      // Angie's thoughts pass with a tap: inert, the tap never arrived.
      expect(t.overlay.inert).toBe(false);
      expect(salidas).toBe(1);
      expect(t.entradas()).toBe(0);
    });

    it('al terminar la salida avisa y cierra el overlay', async () => {
      let terminar: () => void = () => undefined;
      const t = arrancar(() => new Promise<void>((ok) => (terminar = ok)));

      t.entrar.click();
      terminar();
      await Promise.resolve();
      await Promise.resolve();

      expect(t.entradas()).toBe(1);
      expect(t.overlay.classList.contains('gone')).toBe(true);
    });

    it('si se desmonta en el medio, la salida que termina después no arranca nada', async () => {
      let terminar: () => void = () => undefined;
      const t = arrancar(() => new Promise<void>((ok) => (terminar = ok)));

      t.entrar.click();
      t.handle.dispose();
      terminar();
      await Promise.resolve();
      await Promise.resolve();

      expect(t.entradas()).toBe(0);
    });
  });

  it('cerrar es idempotente y no tira', () => {
    const { dispose } = initIntroTusi(hostCompleto());

    expect(() => {
      dispose();
      dispose();
    }).not.toThrow();
  });

  describe('la preferencia de sonido es una sola para toda la app', () => {
    it('si silenciaste en el overlay, queda silenciado para todos y el aviso lo dice', () => {
      sonido().alternar(true);
      const t = arrancar();

      t.ovSound.click();

      expect(sonido().activo()).toBe(false);
      expect(t.ovSoundTxt.textContent).toBe('Sonido silenciado · toca para activar');
    });

    it('arranca mostrando la preferencia guardada, aunque venga apagada de otra visita', () => {
      sonido().alternar(false);
      const t = arrancar();
      expect(t.ovSound.getAttribute('aria-pressed')).toBe('false');
    });

    it('se repinta venga de donde venga el cambio', () => {
      sonido().alternar(false);
      const t = arrancar();

      // As if the prologue's button had turned it on.
      sonido().alternar(true);

      expect(t.ovSound.getAttribute('aria-pressed')).toBe('true');
    });

    it('cerrada, deja de escuchar la preferencia', () => {
      sonido().alternar(true);
      const t = arrancar();
      t.handle.dispose();

      sonido().alternar(false);

      expect(t.ovSound.getAttribute('aria-pressed')).toBe('true');
    });
  });

  describe('visibilidad avisada por el motor', () => {
    it('salir de vista saca el intro del tab-order y volver lo devuelve', () => {
      const t = arrancar();
      const intro = t.host.querySelector<HTMLElement>('.intro')!;

      t.handle.setVisible(false);
      expect(intro.inert).toBe(true);
      expect(t.overlay.inert, 'sin entrar, el overlay no tapa lo de arriba').toBe(true);

      t.handle.setVisible(true);
      expect(intro.inert).toBe(false);
      expect(t.overlay.inert).toBe(false);
    });
  });
});
