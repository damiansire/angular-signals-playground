import type { Mock } from 'vitest';
import { sonido } from '../libs/sonido';
import { initPrologoAnomalia } from './prologo-anomalia';
import { OJOS_MS } from './nacimiento-de-angie';
import { GUION, anclajesDe, armarReloj } from './prologo-guion';
import { cuadrosFalsos, hasta } from './testing/cuadros';

/** Un nodo de audio que acepta todo lo que el prólogo le hace y anota lo que importa. */
function nodoFalso(contexto: unknown) {
  const parametro = () => ({
    value: 0,
    setValueAtTime: () => undefined,
    linearRampToValueAtTime: () => undefined,
    exponentialRampToValueAtTime: () => undefined,
  });
  return {
    context: contexto,
    type: '',
    gain: parametro(),
    frequency: parametro(),
    conectadoA: [] as unknown[],
    connect(destino: unknown) {
      this.conectadoA.push(destino);
      return destino;
    },
    disconnect: vi.fn().mockName('disconnect'),
    start: vi.fn().mockName('start'),
    stop: vi.fn().mockName('stop'),
  };
}

/** Lo justo de un AudioContext compartido para ver qué arma el prólogo encima y qué suelta. */
class ContextoFalso {
  currentTime = 0;
  sampleRate = 44100;
  osciladores: ReturnType<typeof nodoFalso>[] = [];
  ganancias: ReturnType<typeof nodoFalso>[] = [];
  close = vi.fn().mockName('close');
  createGain() {
    const n = nodoFalso(this);
    this.ganancias.push(n);
    return n;
  }
  createOscillator() {
    const n = nodoFalso(this);
    this.osciladores.push(n);
    return n;
  }
  createBiquadFilter() {
    return nodoFalso(this);
  }
  /** Las ráfagas de ruido (los disparos, el salto) arman un buffer y lo tocan. */
  createBuffer(_canales: number, largo: number) {
    return { getChannelData: () => new Float32Array(largo) };
  }
  createBufferSource() {
    return { ...nodoFalso(this), buffer: null as unknown };
  }
}

/**
 * El prólogo es el paso intermedio entre tocar Entrar y que arranque la construcción de Tusi.
 * `alTerminar` es lo único que destraba la landing, así que todo camino de salida tiene que
 * llamarlo, y exactamente una vez.
 *
 * Antes acá solo estaba cubierto el camino DEGRADADO (el prólogo que no puede ni arrancar). Que
 * alguna vez TERMINE y ceda la posta no lo verificaba nadie, en 1.400 líneas de cinemática.
 */
describe('initPrologoAnomalia', () => {
  /** Markup mínimo que el prólogo exige para inicializar. Si falta uno solo, degrada. */
  function hostCompleto(): HTMLElement {
    const host = document.createElement('div');
    host.innerHTML = `
      <div class="prologo">
        <svg class="prologo__escena"></svg>
        <div class="prologo__mascot"></div>
        <p class="prologo__voz"></p>
        <div class="prologo__dialogo">
          <p class="prologo__globo" data-quien="">
            <span class="prologo__quien"></span><span class="prologo__frase"></span>
          </p>
          <p class="prologo__globo" data-quien="">
            <span class="prologo__quien"></span><span class="prologo__frase"></span>
          </p>
        </div>
        <p class="prologo__titulo"></p>
        <div class="prologo__hud">
          <button class="prologo__pause" type="button"></button>
          <button class="prologo__sound" type="button"></button>
          <button class="prologo__speed" type="button"></button>
          <button class="prologo__full" type="button"></button>
          <button class="prologo__skip" type="button"></button>
          <button class="prologo__adelanta" type="button"></button>
        </div>
      </div>`;
    document.body.appendChild(host);
    return host;
  }

  const cerrar: (() => void)[] = [];
  const hosts: HTMLElement[] = [];
  /** La preferencia de sonido es global y persiste entre tests: cada uno la deja como la encontró. */
  let sonidoAlEntrar = true;
  let salida: Mock;

  beforeEach(() => {
    sonidoAlEntrar = sonido().activo();
    // Sin gesto real no hay contexto que abrir, y sin contexto no hay salida: así ningún test
    // depende del hardware de audio. El que necesita una salida le pasa una falsa.
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'salida').mockReturnValue(null);
    // The prologue's net is all effects: it hangs from their bus.
    salida = vi.spyOn(sonido(), 'salidaDeEfectos').mockReturnValue(null);
  });

  afterEach(() => {
    cerrar.splice(0).forEach((fn) => fn());
    hosts.splice(0).forEach((h) => h.remove());
    if (sonido().activo() !== sonidoAlEntrar) sonido().alternar(sonidoAlEntrar);
  });

  function arrancar(fondoDelViaje = false) {
    const host = hostCompleto();
    hosts.push(host);
    let terminado = 0;
    const dispose = initPrologoAnomalia(host, {
      alTerminar: () => (terminado += 1),
      fondoDelViaje,
    });
    cerrar.push(dispose);
    return {
      host,
      skip: host.querySelector<HTMLButtonElement>('.prologo__skip')!,
      raiz: host.querySelector<HTMLElement>('.prologo')!,
      sonido: host.querySelector<HTMLButtonElement>('.prologo__sound')!,
      velocidad: host.querySelector<HTMLButtonElement>('.prologo__speed')!,
      veces: () => terminado,
      cerrar: dispose,
    };
  }

  describe('sonido', () => {
    it('sin audio disponible corre igual, mudo, y termina sin tirar', () => {
      const p = arrancar();

      expect(p.raiz.hidden).toBe(false);
      expect(() => p.skip.click()).not.toThrow();
      expect(p.veces()).toBe(1);
    });

    it('sintetiza sobre la salida de efectos y nunca cierra el contexto compartido', async () => {
      const ctx = new ContextoFalso();
      const comun = nodoFalso(ctx);
      salida.mockReturnValue({
        ctx: ctx as unknown as AudioContext,
        salida: comun as unknown as AudioNode,
      });
      const p = arrancar();
      await hasta(() => ctx.osciladores.length > 0);

      const [zumbido] = ctx.osciladores;
      expect(zumbido, 'armó el zumbido').toBeDefined();
      expect(
        ctx.ganancias.some((g) => g.conectadoA.includes(comun)),
        'cuelga de la salida del director',
      ).toBe(true);

      p.skip.click();
      expect(ctx.close, 'al saltar').not.toHaveBeenCalled();

      p.cerrar();
      expect(zumbido.stop).toHaveBeenCalled();
      expect(zumbido.disconnect).toHaveBeenCalled();
      expect(ctx.close, 'al cerrar').not.toHaveBeenCalled();
    });

    it('el botón de sonido cambia la preferencia GLOBAL y se repinta si cambia desde otro lado', () => {
      const p = arrancar();
      const antes = sonido().activo();

      p.sonido.click();
      expect(sonido().activo()).toBe(!antes);
      expect(p.sonido.getAttribute('aria-pressed')).toBe(String(!antes));

      // Como si lo hubiera silenciado el toggle del intro.
      sonido().alternar(false);
      expect(p.sonido.getAttribute('aria-label')).toBe('Sonido: no');
      sonido().alternar(true);
      expect(p.sonido.getAttribute('aria-label')).toBe('Sonido: sí');
    });

    it('cerrado, deja de escuchar la preferencia', () => {
      const p = arrancar();
      sonido().alternar(true);
      p.cerrar();

      sonido().alternar(false);

      expect(p.sonido.getAttribute('aria-label')).toBe('Sonido: sí');
    });
  });

  describe('voces', () => {
    /** A ×3 la primera línea entra en unos 300 ms en vez de 800. */
    function aTodaVelocidad(p: ReturnType<typeof arrancar>): void {
      p.velocidad.click();
      p.velocidad.click();
      p.velocidad.click();
    }

    it('cada línea habla con la voz de su personaje, en la ventana que dura en pantalla', async () => {
      const habla = vi.spyOn(sonido(), 'hablar').mockReturnValue(undefined);
      const p = arrancar();
      aTodaVelocidad(p);

      await hasta(() => vi.mocked(habla).mock.calls.length > 0);

      const [quien, texto, ventana] = vi.mocked(habla).mock.calls[0];
      expect(quien).toBe(GUION[0].quien);
      expect(texto).toBe(GUION[0].txt);
      expect(ventana).toBeGreaterThan(0);
    });

    it('un solo interruptor: apagar el sonido calla también a los personajes', () => {
      sonido().alternar(true);
      const callar = vi.spyOn(sonido(), 'callar').mockReturnValue(undefined);
      const p = arrancar();

      p.sonido.click();

      expect(sonido().activo()).toBe(false);
      expect(callar).toHaveBeenCalled();
      expect(p.host.querySelector('.prologo__voice')).toBeNull();
    });
  });

  describe('skipping the current line', () => {
    const fraseEnPantalla = (host: HTMLElement): string =>
      [...host.querySelectorAll<HTMLElement>('.prologo__globo')]
        .filter((g) => g.dataset['quien'] !== '')
        .map((g) => g.querySelector('.prologo__frase')!.textContent)
        .join(' / ');
    /** Frames that the fast run needs at most: 350 ms, and some to spare. */
    const ADELANTO = 26;

    function conLaPrimeraLinea() {
      const habla = vi.spyOn(sonido(), 'hablar').mockReturnValue(undefined);
      const callar = vi.spyOn(sonido(), 'callar').mockReturnValue(undefined);
      const cuadros = cuadrosFalsos();
      const p = arrancar();
      const boton = p.host.querySelector<HTMLButtonElement>('.prologo__adelanta')!;
      cuadros.avanzar(60);
      expect(fraseEnPantalla(p.host)).toContain(GUION[0].txt);
      return { ...p, habla, callar, cuadros, boton };
    }
    const dichas = (habla: Mock): unknown[] => habla.mock.calls.map((c) => c[1]);

    it('goes to the next line in a moment, cuts the voice and says the new one', () => {
      const p = conLaPrimeraLinea();
      p.callar.mockClear();

      p.boton.click();
      expect(p.callar).toHaveBeenCalled();
      p.cuadros.avanzar(ADELANTO);

      expect(fraseEnPantalla(p.host)).toContain(GUION[1].txt);
      expect(dichas(p.habla)).toEqual([GUION[0].txt, GUION[1].txt]);
    });

    it('then the story goes on at its own pace', () => {
      const p = conLaPrimeraLinea();
      p.boton.click();
      p.cuadros.avanzar(ADELANTO * 2);

      expect(dichas(p.habla)).toHaveLength(2);
    });

    it('pressed twice in a row skips two lines, and the one in between is not heard', () => {
      const p = conLaPrimeraLinea();
      p.boton.click();
      p.boton.click();
      p.cuadros.avanzar(ADELANTO);

      expect(dichas(p.habla)).toEqual([GUION[0].txt, GUION[2].txt]);
    });

    it('the right arrow does the same, and a held key counts once', () => {
      const p = conLaPrimeraLinea();
      const flecha = (repeat: boolean) =>
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, repeat }),
        );
      flecha(false);
      flecha(true);
      p.cuadros.avanzar(ADELANTO);

      expect(dichas(p.habla)).toEqual([GUION[0].txt, GUION[1].txt]);
    });

    it('while paused, it resumes the story', () => {
      const p = conLaPrimeraLinea();
      const pausa = p.host.querySelector<HTMLButtonElement>('.prologo__pause')!;
      pausa.click();
      p.boton.click();
      p.cuadros.avanzar(ADELANTO);

      expect(pausa.getAttribute('aria-pressed')).toBe('false');
      expect(fraseEnPantalla(p.host)).toContain(GUION[1].txt);
    });

    it('never skips the minigame: it stops there, and the button goes while the sheet is open', () => {
      vi.spyOn(sonido(), 'hablar').mockReturnValue(undefined);
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      const pedidos: number[] = [];
      cerrar.push(
        initPrologoAnomalia(host, {
          alTerminar: () => undefined,
          operadores: (_huecos, cual) => {
            pedidos.push(cual);
            return new Promise<void>(() => undefined);
          },
        }),
      );
      const boton = host.querySelector<HTMLButtonElement>('.prologo__adelanta')!;
      for (let i = 0; i < GUION.length + 5; i++) {
        boton.click();
        cuadros.avanzar(ADELANTO);
      }

      expect(pedidos).toEqual([0]);
      expect(boton.hidden).toBe(true);
    });

    it('pressed until the end, the story ends once', () => {
      const p = conLaPrimeraLinea();
      for (let i = 0; i < GUION.length + 5; i++) {
        p.boton.click();
        p.cuadros.avanzar(ADELANTO);
      }

      expect(p.veces()).toBe(1);
    });
  });

  it('dibuja la escena en el SVG: las cuatro naves, cada una tocable', () => {
    const p = arrancar();
    const naves = p.host.querySelectorAll('.prologo__escena [data-nave]');
    expect(naves.length).toBe(4);
  });

  it('tocar una nave no pausa ni termina el prólogo', () => {
    const p = arrancar();
    const nave = p.host.querySelector<SVGGElement>('.prologo__escena [data-nave="0"]')!;
    nave.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10 }),
    );

    expect(p.veces()).toBe(0);
    expect(p.host.querySelector('.prologo__pause')!.getAttribute('aria-pressed')).toBe('false');
  });

  it('con su markup completo NO cede la posta de entrada: el prólogo corre', () => {
    const p = arrancar();
    expect(p.veces()).toBe(0);
    expect(p.raiz.hidden).toBe(false);
  });

  describe('es modal: el recorrido de atrás no se mueve mientras corre', () => {
    const tecla = (key: string): KeyboardEvent => {
      const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      document.body.dispatchEvent(e);
      return e;
    };

    it('consume las teclas de desplazamiento, que el motor ignora ya consumidas', () => {
      arrancar();

      for (const key of ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End']) {
        expect(tecla(key).defaultPrevented, key).toBe(true);
      }
    });

    it('consume la rueda sobre la cinemática', () => {
      const p = arrancar();
      const rueda = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true });

      p.raiz.dispatchEvent(rueda);

      expect(rueda.defaultPrevented).toBe(true);
    });

    it('en la nave abierta no hay nada que bajar: ni el dedo ni la rueda mueven lo de atrás', () => {
      const p = arrancar();
      const nave = document.createElement('section');
      nave.className = 'prologo__operadores';
      p.raiz.append(nave);

      for (const tipo of ['wheel', 'touchmove']) {
        const adentro = new Event(tipo, { bubbles: true, cancelable: true });
        nave.dispatchEvent(adentro);
        expect(adentro.defaultPrevented, `${tipo} en la nave`).toBe(true);
      }
    });

    it('en la nave abierta el espacio no pausa la historia, y sus botones lo reciben', () => {
      const p = arrancar();
      const nave = document.createElement('section');
      nave.className = 'prologo__operadores';
      const boton = nave.appendChild(document.createElement('button'));
      p.raiz.append(nave);
      const espacio = (en: Element): boolean => {
        const e = new KeyboardEvent('keydown', { code: 'Space', bubbles: true, cancelable: true });
        en.dispatchEvent(e);
        return e.defaultPrevented;
      };

      expect(espacio(nave), 'la página de atrás no baja').toBe(true);
      expect(espacio(boton), 'apretar el botón con el teclado').toBe(false);
      const pausa = p.host.querySelector('.prologo__pause')!;
      expect(pausa.getAttribute('aria-pressed')).toBe('false');
    });

    it('el destello, que tapa la escena entera sin verse, no se queda con los toques', () => {
      const p = arrancar();
      const destello = p.host.querySelector('.prologo__escena circle[fill="url(#pa-destello)"]')!;

      expect(destello.getAttribute('pointer-events')).toBe('none');
    });

    it('al saltar devuelve las teclas y la rueda', () => {
      const p = arrancar();
      p.skip.click();
      const rueda = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true });
      p.raiz.dispatchEvent(rueda);

      expect(tecla('ArrowDown').defaultPrevented).toBe(false);
      expect(rueda.defaultPrevented).toBe(false);
    });
  });

  describe('con movimiento reducido', () => {
    /** La preferencia de movimiento, a mano: arranca como diga el test y avisa cuando cambia. */
    function movimiento(reducido: boolean) {
      let avisar: ((e: MediaQueryListEvent) => void) | undefined;
      const real = window.matchMedia.bind(window);
      vi.spyOn(window, 'matchMedia').mockImplementation((q: string) =>
        q.includes('reduced-motion')
          ? ({
              matches: reducido,
              media: q,
              addEventListener: (_t: string, fn: (e: MediaQueryListEvent) => void) => (avisar = fn),
              removeEventListener: () => undefined,
            } as unknown as MediaQueryList)
          : real(q),
      );
      return { reducir: () => avisar?.({ matches: true } as MediaQueryListEvent) };
    }

    it('pedirlo a mitad de la cinemática, sin nada que jugar, la termina en el cuadro siguiente', () => {
      const m = movimiento(false);
      const cuadros = cuadrosFalsos();
      const p = arrancar();
      cuadros.avanzar(3);
      expect(p.veces(), 'arrancó corriendo').toBe(0);

      m.reducir();
      cuadros.avanzar(2);

      expect(p.veces()).toBe(1);
      expect(p.raiz.hidden).toBe(true);
    });

    it('sin nada que jugar no se muestra: termina antes de destapar', () => {
      movimiento(true);
      const p = arrancar();
      expect(p.veces()).toBe(1);
      expect(p.raiz.hidden).toBe(true);
    });

    it('la Introducción se juega igual: quieto, salta de orden en orden y espera cada hoja', async () => {
      movimiento(true);
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      let terminado = 0;
      let resolver: () => void = () => undefined;
      const pedido = vi
        .fn()
        .mockName('operadores')
        .mockImplementation(() => new Promise<void>((ok) => (resolver = ok)));
      cerrar.push(
        initPrologoAnomalia(host, {
          alTerminar: () => (terminado += 1),
          operadores: pedido,
        }),
      );
      const frase = (): string =>
        [...host.querySelectorAll('.prologo__frase')].map((f) => f.textContent).join(' | ');

      cuadros.avanzar(2);
      expect(pedido).toHaveBeenCalledTimes(1);
      expect(frase()).toContain('Dupliquen la velocidad');
      cuadros.avanzar(300);
      expect(terminado, 'espera la primera hoja').toBe(0);

      for (const k of [1, 2]) {
        resolver();
        await new Promise((ok) => setTimeout(ok));
        cuadros.avanzar(2);
        expect(pedido).toHaveBeenCalledTimes(k + 1);
        expect(terminado, `espera la hoja ${k + 1}`).toBe(0);
      }
      resolver();
      await new Promise((ok) => setTimeout(ok));
      cuadros.avanzar(2);
      expect(terminado).toBe(1);
      expect(pedido).toHaveBeenCalledTimes(3);
    });
  });

  describe('pestaña oculta', () => {
    function ocultarPestaña(oculta: boolean, spy: Mock): void {
      spy.mockReturnValue(oculta);
      document.dispatchEvent(new Event('visibilitychange'));
    }

    it('se pausa al ocultarse y se reanuda al volver', () => {
      const p = arrancar();
      const pausa = p.host.querySelector<HTMLButtonElement>('.prologo__pause')!;
      const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);

      ocultarPestaña(true, oculta);
      expect(pausa.getAttribute('aria-pressed'), 'oculta').toBe('true');

      ocultarPestaña(false, oculta);
      expect(pausa.getAttribute('aria-pressed'), 'de vuelta').toBe('false');
    });

    it('si la pausa la puso la persona, volver a la pestaña no la saca', () => {
      const p = arrancar();
      const pausa = p.host.querySelector<HTMLButtonElement>('.prologo__pause')!;
      const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);

      pausa.click();
      ocultarPestaña(true, oculta);
      ocultarPestaña(false, oculta);

      expect(pausa.getAttribute('aria-pressed')).toBe('true');
    });
  });

  describe('el minijuego de operadores', () => {
    function conMinijuego(desde: string) {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      let resolver: () => void = () => undefined;
      const pedido = vi
        .fn()
        .mockName('operadores')
        .mockImplementation(() => new Promise<void>((ok) => (resolver = ok)));
      cerrar.push(
        initPrologoAnomalia(host, { alTerminar: () => undefined, desde, operadores: pedido }),
      );
      const frase = (): string =>
        [...host.querySelectorAll('.prologo__frase')].map((f) => f.textContent).join(' | ');
      const opacidad = (texto: string): string | undefined =>
        [...host.querySelectorAll<HTMLElement>('.prologo__globo')].find((g) =>
          g.textContent?.includes(texto),
        )?.style.opacity;
      return { cuadros, pedido, frase, opacidad, resolver: () => resolver() };
    }

    it('cada orden del capitán abre su hoja, y la historia espera en ella', async () => {
      const m = conMinijuego('anom-atraidos');
      const ordenes = [
        ['Dupliquen la velocidad', 'Velocidad duplicada con éxito'],
        ['mídela en tu panel', 'Antes íbamos a 10'],
        ['Filtra el agua', 'Motor limpio'],
      ];
      for (const [k, [orden, despues]] of ordenes.entries()) {
        m.cuadros.avanzar(1500);
        expect(m.pedido).toHaveBeenCalledTimes(k + 1);
        expect(m.pedido.mock.calls[k][1], 'pide esa hoja y no otra').toBe(k);
        expect(m.frase()).toContain(orden);

        // Long scene: the order stays there, nobody hurries it, and it is not caught mid fade-out.
        m.cuadros.avanzar(1000);
        expect(m.frase()).toContain(orden);
        expect(m.opacidad(orden), 'la orden se lee entera bajo la hoja').toBe('1');
        expect(m.pedido).toHaveBeenCalledTimes(k + 1);

        m.resolver();
        await new Promise((ok) => setTimeout(ok));
        for (let i = 0; i < 400 && !m.frase().includes(despues); i++) m.cuadros.avanzar(5);
        expect(m.frase(), 'la tripulación sigue después de la hoja').toContain(despues);
      }
    });

    it('la ráfaga de todos los operadores va antes de las órdenes, sin hoja', () => {
      const m = conMinijuego('anom-atraidos');
      for (let i = 0; i < 400 && !m.frase().includes('Activen todos'); i++) m.cuadros.avanzar(5);
      expect(m.frase()).toContain('Activen todos los operadores');
      expect(m.pedido).not.toHaveBeenCalled();
    });

    it('quien arranca después de una hoja no la vuelve a jugar', () => {
      const m = conMinijuego('anom-medida');
      m.cuadros.avanzar(1500);
      expect(m.pedido).toHaveBeenCalledTimes(1);
      expect(m.pedido.mock.calls[0][1]).toBe(2);
    });

    it('quien arranca después de la orden no pasa por el minijuego', () => {
      const m = conMinijuego('anom-pipes');
      m.cuadros.avanzar(400);
      expect(m.pedido).not.toHaveBeenCalled();
    });
  });

  describe('los puntos para retomar', () => {
    it('avisa cada punto una vez y en orden, y no los que quedaron antes del arranque', () => {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      const pasados: string[] = [];
      cerrar.push(
        initPrologoAnomalia(host, {
          alTerminar: () => undefined,
          desde: 'anom-lento',
          alPasarPunto: (linea) => pasados.push(linea),
        }),
      );
      for (let i = 0; i < 4000 && pasados.length < 2; i++) cuadros.avanzar(1);

      expect(pasados).toEqual(['anom-manual', 'anom-leyes']);
    });

    it('al retomar no repite la línea anterior: la primera que habla es la del punto guardado', () => {
      const cuadros = cuadrosFalsos();
      const habla = vi.spyOn(sonido(), 'hablar').mockReturnValue(undefined);
      const host = hostCompleto();
      hosts.push(host);
      cerrar.push(initPrologoAnomalia(host, { alTerminar: () => undefined, desde: 'anom-lento' }));
      for (let i = 0; i < 200 && vi.mocked(habla).mock.calls.length === 0; i++) cuadros.avanzar(1);

      expect(vi.mocked(habla).mock.calls[0][1]).toBe(GUION.find((l) => l.id === 'anom-lento')!.txt);
    });

    it('sin nadie que escuche, la historia avanza igual por los puntos', () => {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      cerrar.push(initPrologoAnomalia(host, { alTerminar: () => undefined, desde: 'anom-lento' }));
      cuadros.avanzar(600);

      expect(cuadros.pendientes()).toBe(1);
    });
  });

  describe('Angie vuelve de la luz', () => {
    it('llega con los ojos cerrados, los abre al estar entera y mira al capitán', () => {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      const reloj = armarReloj();
      const { choque } = anclajesDe(reloj);
      const desde = reloj.find((l) => l.id === 'reclamo-loco')!.t0 - 300;
      const caras: string[] = [];
      const vida: boolean[] = [];
      const miradas: { x: number; y: number }[] = [];
      cerrar.push(
        initPrologoAnomalia(host, {
          alTerminar: () => undefined,
          desde: 'reclamo-loco',
          alCambiarCara: (cara) => caras.push(cara),
          alCambiarMascota: (viva) => vida.push(viva),
          alMirar: (x, y) => miradas.push({ x, y }),
        }),
      );
      const mascota = host.querySelector<HTMLElement>('.prologo__mascot')!;
      let ahora = desde;
      const hasta = (t: number) => {
        const n = Math.ceil((t - ahora) / 16);
        cuadros.avanzar(n);
        ahora += n * 16;
      };

      hasta(choque - 40);
      expect(caras).toEqual(['silencio']);
      expect(mascota.style.visibility).toBe('hidden');

      hasta(choque + 200);
      expect(mascota.style.visibility).toBe('visible');
      expect(vida).not.toContain(true);
      expect(miradas).toEqual([]);

      hasta(choque + OJOS_MS + 200);
      expect(caras).toEqual(['silencio', 'neutral']);
      expect(vida.at(-1)).toBe(true);
      expect(miradas).toHaveLength(1);
    });
  });

  describe('el manual de a bordo', () => {
    function conManual(desde: string) {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      let resolver: () => void = () => undefined;
      const pedido = vi
        .fn()
        .mockName('manual')
        .mockImplementation(() => new Promise<void>((ok) => (resolver = ok)));
      cerrar.push(
        initPrologoAnomalia(host, { alTerminar: () => undefined, desde, manual: pedido }),
      );
      const frase = (): string =>
        [...host.querySelectorAll('.prologo__frase')].map((f) => f.textContent).join(' | ');
      return { cuadros, host, pedido, frase, resolver: () => resolver() };
    }

    it('se abre con la orden del capitán ya leída, con sus cinco páginas, y la historia espera', async () => {
      const m = conManual('anom-velocidad');
      m.cuadros.avanzar(400);
      expect(m.pedido).toHaveBeenCalledTimes(1);
      expect((vi.mocked(m.pedido).mock.lastCall![0] as readonly unknown[]).length).toBe(5);
      expect(m.frase()).toContain('el manual de a bordo');

      m.cuadros.avanzar(1000);
      expect(m.frase()).not.toContain('leyes del espacio');

      m.resolver();
      await new Promise((ok) => setTimeout(ok));
      // Dos segundos: alcanza para la línea siguiente y no para pasarla.
      m.cuadros.avanzar(120);
      expect(m.frase()).toContain('leyes del espacio');
      expect(m.pedido).toHaveBeenCalledTimes(1);
    });

    it('adentro del manual las teclas son del manual, y el espacio no pausa la historia', () => {
      const m = conManual('anom-velocidad');
      m.cuadros.avanzar(400);
      const raiz = m.host.querySelector<HTMLElement>('.prologo')!;
      const manual = document.createElement('section');
      manual.className = 'prologo__manual';
      manual.tabIndex = -1;
      raiz.append(manual);
      const tecla = (destino: EventTarget, key: string, code = key) => {
        const e = new KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true });
        destino.dispatchEvent(e);
        return e;
      };

      // Las desplaza la vista, que muestra el manual (`pasoEnElManual`): el motor no las toca.
      expect(tecla(manual, ' ', 'Space').defaultPrevented).toBe(false);
      expect(tecla(manual, 'ArrowDown').defaultPrevented).toBe(false);
      expect(tecla(document.body, 'ArrowDown').defaultPrevented).toBe(false);
      const pausa = m.host.querySelector<HTMLButtonElement>('.prologo__pause')!;
      expect(pausa.getAttribute('aria-pressed')).toBe('false');
      // Afuera del manual siguen frenadas: el recorrido de atrás las escucha.
      expect(tecla(pausa, 'ArrowDown').defaultPrevented).toBe(true);

      // La rueda scrollea el manual, pero no llega al recorrido de atrás, que la escucha más arriba.
      const atras = vi.fn().mockName('rueda del recorrido');
      m.host.addEventListener('wheel', atras);
      const ruedaAdentro = new WheelEvent('wheel', {
        deltaY: 100,
        bubbles: true,
        cancelable: true,
      });
      manual.dispatchEvent(ruedaAdentro);
      expect(ruedaAdentro.defaultPrevented).toBe(false);
      expect(atras).not.toHaveBeenCalled();
      m.host.removeEventListener('wheel', atras);
      const ruedaAfuera = new WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true });
      raiz.dispatchEvent(ruedaAfuera);
      expect(ruedaAfuera.defaultPrevented).toBe(true);
    });

    describe('con la escena tapada por la pantalla', () => {
      const avisoDe = (m: ReturnType<typeof conManual>) =>
        vi.mocked(m.pedido).mock.lastCall![1] as (tapada: boolean) => void;

      it('deja de dibujarse, y vuelve cuando la pantalla está por dejarla ver', async () => {
        const m = conManual('anom-velocidad');
        m.cuadros.avanzar(400);
        expect(m.cuadros.pendientes(), 'mientras la cámara se acerca').toBe(1);

        avisoDe(m)(true);
        m.cuadros.avanzar(2);
        expect(m.cuadros.pendientes(), 'tapada').toBe(0);

        avisoDe(m)(false);
        expect(m.cuadros.pendientes(), 'el negro se va').toBe(1);
        // Vuelve a dibujarse, pero la historia sigue esperando a que el manual se cierre.
        m.cuadros.avanzar(200);
        expect(m.frase()).not.toContain('leyes del espacio');

        m.resolver();
        await new Promise((ok) => setTimeout(ok));
        m.cuadros.avanzar(120);
        expect(m.frase()).toContain('leyes del espacio');
        expect(m.cuadros.pendientes()).toBe(1);
      });

      it('si el manual se cierra sin avisar que la destapa, la historia sigue igual', async () => {
        const m = conManual('anom-velocidad');
        m.cuadros.avanzar(400);
        avisoDe(m)(true);
        m.cuadros.avanzar(2);

        m.resolver();
        await new Promise((ok) => setTimeout(ok));
        m.cuadros.avanzar(120);
        expect(m.frase()).toContain('leyes del espacio');
      });

      it('un aviso que llega con el manual ya cerrado no frena la historia', async () => {
        const m = conManual('anom-velocidad');
        m.cuadros.avanzar(400);
        m.resolver();
        await new Promise((ok) => setTimeout(ok));

        avisoDe(m)(true);
        m.cuadros.avanzar(120);
        expect(m.cuadros.pendientes()).toBe(1);
        expect(m.frase()).toContain('leyes del espacio');
      });

      it('sacar la pausa dibuja un cuadro y vuelve a dormir; destaparla en pausa no la arranca', () => {
        const m = conManual('anom-velocidad');
        m.cuadros.avanzar(400);
        avisoDe(m)(true);
        m.cuadros.avanzar(2);
        const pausa = m.host.querySelector<HTMLButtonElement>('.prologo__pause')!;

        pausa.click();
        pausa.click();
        expect(m.cuadros.pendientes(), 'al sacar la pausa').toBe(1);
        m.cuadros.avanzar(2);
        expect(m.cuadros.pendientes(), 'sigue tapada').toBe(0);

        pausa.click();
        avisoDe(m)(false);
        expect(m.cuadros.pendientes(), 'destapada en pausa').toBe(0);
        pausa.click();
        expect(m.cuadros.pendientes(), 'y sin pausa').toBe(1);
      });

      it('no descansa hasta que el zumbido terminó de irse, y al volver no entra de golpe', async () => {
        const ctx = new ContextoFalso();
        salida.mockReturnValue({
          ctx: ctx as unknown as AudioContext,
          salida: nodoFalso(ctx) as unknown as AudioNode,
        });
        const m = conManual('anom-velocidad');
        const avanzar = (cuadros: number): void => {
          for (let i = 0; i < cuadros; i++) {
            ctx.currentTime += 0.016;
            m.cuadros.avanzar(1);
          }
        };
        for (let i = 0; i < 2000 && !vi.mocked(m.pedido).mock.calls.length; i++) avanzar(1);
        // La red se arma en este orden: la ganancia general y, después, la del zumbido.
        const zumbido = ctx.ganancias[1].gain;
        const sonando = zumbido.value;
        expect(sonando, 'la anomalía ya zumba').toBeGreaterThan(0);

        avisoDe(m)(true);
        avanzar(10);
        expect(m.cuadros.pendientes(), 'el zumbido todavía se está yendo').toBe(1);
        avanzar(80);
        expect(zumbido.value).toBe(0);
        expect(m.cuadros.pendientes(), 'callado y tapada').toBe(0);

        // Un minuto leyendo: ese tiempo no cuenta como fundido.
        ctx.currentTime += 60;
        m.resolver();
        await new Promise((ok) => setTimeout(ok));
        avanzar(2);
        expect(zumbido.value).toBeGreaterThan(0);
        expect(zumbido.value).toBeLessThan(sonando * 0.2);
      });

      it('saltar la intro con la escena tapada no la despierta', async () => {
        const m = conManual('anom-velocidad');
        m.cuadros.avanzar(400);
        avisoDe(m)(true);
        m.cuadros.avanzar(2);

        m.host.querySelector<HTMLButtonElement>('.prologo__skip')!.click();
        // Al saltar, quien muestra el manual lo cierra.
        m.resolver();
        await new Promise((ok) => setTimeout(ok));
        expect(m.cuadros.pendientes()).toBe(0);
      });
    });

    it('quien arranca después de la orden no pasa por el manual', () => {
      const m = conManual('anom-leyes');
      m.cuadros.avanzar(400);
      expect(m.pedido).not.toHaveBeenCalled();
    });
  });

  describe('el árbol de Signal Space', () => {
    function conArbol(desde: string) {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      let resolver: () => void = () => undefined;
      const pedido = vi
        .fn()
        .mockName('arbol')
        .mockImplementation(() => new Promise<void>((ok) => (resolver = ok)));
      cerrar.push(initPrologoAnomalia(host, { alTerminar: () => undefined, desde, arbol: pedido }));
      const frase = (): string =>
        [...host.querySelectorAll('.prologo__frase')].map((f) => f.textContent).join(' | ');
      const opacidad = (texto: string): string | undefined =>
        [...host.querySelectorAll<HTMLElement>('.prologo__globo')].find((g) =>
          g.textContent?.includes(texto),
        )?.style.opacity;
      return { cuadros, pedido, frase, opacidad, resolver: () => resolver() };
    }

    it('Angie lo muestra con la pregunta del viaje ya hecha, y la historia espera', async () => {
      const m = conArbol('leccion-pregunta');
      // Las líneas duran lo que su voz grabada (docs/voces.md): de sobra, porque la historia se
      // queda quieta esperando el árbol.
      m.cuadros.avanzar(700);
      expect(m.pedido).toHaveBeenCalledTimes(1);
      expect(
        (
          vi.mocked(m.pedido).mock.lastCall![0] as {
            id: string;
          }
        ).id,
      ).toBe('signals-change-detection');
      expect(m.frase()).toContain('Miren el árbol');

      m.cuadros.avanzar(1000);
      expect(m.frase()).not.toContain('Guarden esa pregunta');

      m.resolver();
      await new Promise((ok) => setTimeout(ok));
      m.cuadros.avanzar(120);
      expect(m.frase()).toContain('Guarden esa pregunta');
      expect(m.pedido).toHaveBeenCalledTimes(1);
    });

    it('tapada por el árbol, la escena no se dibuja y Angie deja de moverse sola', async () => {
      const cuadros = cuadrosFalsos();
      const host = hostCompleto();
      hosts.push(host);
      let resolver: () => void = () => undefined;
      const vida: boolean[] = [];
      let tapar: (tapada: boolean) => void = () => undefined;
      cerrar.push(
        initPrologoAnomalia(host, {
          alTerminar: () => undefined,
          desde: 'leccion-pregunta',
          alCambiarMascota: (viva) => vida.push(viva),
          arbol: (_pagina, alTapar) => {
            tapar = alTapar;
            return new Promise<void>((ok) => (resolver = ok));
          },
        }),
      );
      cuadros.avanzar(700);
      expect(vida.at(-1), 'Angie ya nació').toBe(true);

      tapar(true);
      cuadros.avanzar(2);
      expect(cuadros.pendientes()).toBe(0);
      expect(vida.at(-1)).toBe(false);

      resolver();
      await new Promise((ok) => setTimeout(ok));
      cuadros.avanzar(2);
      expect(cuadros.pendientes()).toBe(1);
      expect(vida.at(-1)).toBe(true);
    });

    it('quien arranca después de mostrarlo no lo vuelve a ver', () => {
      const m = conArbol('leccion-guarden');
      m.cuadros.avanzar(400);
      expect(m.pedido).not.toHaveBeenCalled();
    });
  });

  it('dice quién habla, y la voz misteriosa no se nombra', async () => {
    const host = hostCompleto();
    const cerrar = initPrologoAnomalia(host, { alTerminar: () => undefined });
    const rotulo = host.querySelector<HTMLElement>('.prologo__quien')!;
    // La primera línea del guion la dice el capitán.
    await hasta(() => rotulo.textContent !== '');
    expect(rotulo.textContent).toBe('Capitán');
    expect(rotulo.classList).toContain('prologo__quien--visible');
    cerrar();
  });

  it('saltar cede la posta exactamente una vez y oculta el prólogo', () => {
    const p = arrancar();

    p.skip.click();

    expect(p.veces()).toBe(1);
    expect(p.raiz.hidden).toBe(true);
  });

  it('como fondo del viaje, saltar deja la escena a la vista hasta que se cierra', () => {
    const p = arrancar(true);

    p.skip.click();

    expect(p.veces()).toBe(1);
    expect(p.raiz.hidden).toBe(false);
    expect(p.raiz.classList).toContain('prologo--terminado');
    p.cerrar();
    expect(p.raiz.hidden).toBe(true);
    expect(p.raiz.classList).not.toContain('prologo--terminado');
  });

  it('saltar dos veces sigue cediendo la posta una sola vez', () => {
    const p = arrancar();

    p.skip.click();
    p.skip.click();
    p.skip.click();

    expect(p.veces()).toBe(1);
  });

  it('cerrar después de haber salteado no vuelve a llamar ni tira', () => {
    const p = arrancar();
    p.skip.click();

    expect(() => cerrar.splice(0).forEach((fn) => fn())).not.toThrow();
    expect(p.veces()).toBe(1);
  });

  it('cerrar sin haber salteado tampoco tira', () => {
    arrancar();
    expect(() => cerrar.splice(0).forEach((fn) => fn())).not.toThrow();
  });

  it('cede la posta aunque no encuentre su markup: la landing no puede quedar trabada', () => {
    const host = document.createElement('div');
    let terminado = 0;

    const dispose = initPrologoAnomalia(host, { alTerminar: () => (terminado += 1) });

    expect(terminado).toBe(1);
    expect(typeof dispose).toBe('function');
    expect(() => dispose()).not.toThrow();
  });
});
