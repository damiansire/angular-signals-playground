import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { Location } from '@angular/common';
import { Router, provideRouter } from '@angular/router';

import { IntegradaVistaComponent } from './integrada-vista.component';
import { TripulacionComponent } from '../components-draw/tripulacion/tripulacion.component';
import { cuadrosFalsos, hasta } from './testing/cuadros';
import { LLEGA_DE_LA_ELECCION } from './planeta/llegada';
import { parseWhereQuery } from './url-sync';
import { CLAVE_PARTIDA } from '../libs/partida';
import { sonido } from '../libs/sonido';
import { signalsRoutesTree } from '../signals/signals-routes-tree';

/**
 * La vista de la ruta `/` es el producto entero, y su boot es imperativo: los gates verificaban que
 * el proyecto COMPILA, no que la app ARRANQUE, y el deploy publica en cuanto cierran en verde. Estos
 * tests cubren el arranque real y, sobre todo, el contrato de teardown.
 */
describe('IntegradaVistaComponent', () => {
  /** La colina arranca en `afterNextRender`, que corre después del primer ciclo de detección. */
  async function montar() {
    const fixture = TestBed.createComponent(IntegradaVistaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  /** Lo privado del componente, para manejar el viaje sin jugar la historia entera. */
  const viaje = (fixture: ComponentFixture<IntegradaVistaComponent>) =>
    fixture.componentInstance as unknown as {
      abrirCinematica(capitulo: number): Promise<void>;
      alTerminarCinematica(): void;
      leerEtapa(concepto: number, desde: number): Promise<void>;
      mostrarElFin(): Promise<void>;
      pasarPorLaBase(concepto: number, destino: number | undefined): Promise<boolean>;
      salirDeLaBase(salida: 'volando' | 'boton'): void;
    };

  /** Abre la hoja de una etapa y devuelve su `.subhost`, donde se monta la pantalla. */
  async function abrirEtapa(
    fixture: ComponentFixture<IntegradaVistaComponent>,
    concepto: number,
  ): Promise<HTMLElement> {
    void viaje(fixture).leerEtapa(concepto, 0);
    await fixture.whenStable();
    return fixture.nativeElement.querySelector('.manual-suelto .subhost') as HTMLElement;
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [IntegradaVistaComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }),
  );
  // La vista guarda dónde quedó la historia: sin esto, cada test le dejaba su lugar al siguiente.
  beforeEach(() => localStorage.removeItem(CLAVE_PARTIDA));
  afterEach(() => localStorage.removeItem(CLAVE_PARTIDA));

  it('elegida la música, va a la pantalla del planeta y le dice de dónde viene', async () => {
    const fixture = await montar();
    const ir = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    (fixture.componentInstance as unknown as { irAlPlaneta(): void }).irAlPlaneta();
    expect(ir).toHaveBeenCalledWith('/music', { info: LLEGA_DE_LA_ELECCION });
  });

  it('the effects switch at the hill and in the prologue bar is one: it turns off only the effects', async () => {
    const fixture = await montar();
    const host: HTMLElement = fixture.nativeElement;
    const botones = [
      ...host.querySelectorAll<HTMLButtonElement>('.ini__ajustes button, .prologo__hud button'),
    ].filter((b) => b.getAttribute('aria-label') === 'Efectos de sonido');
    expect(botones.length, 'the hill and the prologue').toBe(2);
    const conSonido = sonido().activo();
    try {
      sonido().alternarEfectos(true);
      botones[0].click();
      await fixture.whenStable();
      expect(sonido().efectosActivos()).toBe(false);
      expect(sonido().activo(), 'the sound switch stays as it was').toBe(conSonido);
      expect(botones.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'false']);
      botones[1].click();
      await fixture.whenStable();
      expect(sonido().efectosActivos()).toBe(true);
      expect(botones.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'true']);
    } finally {
      sonido().alternarEfectos(true);
      fixture.destroy();
    }
  });

  it('arranca sin tirar, en la colina, y sin nada de la molécula (ADR 0021)', async () => {
    const fixture = await montar();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('#stage'), '#stage').toBeTruthy();
    expect(host.querySelector('.intro .tusi'), 'la colina').toBeTruthy();
    for (const molecula of ['svg.mol', '#atoms', '#bonds', '.card--sub', '.topbar', '.rail']) {
      expect(host.querySelector(molecula), molecula).toBeNull();
    }

    fixture.destroy();
  });

  describe('la colina tapada por el viaje', () => {
    it('una cinemática la tapa: deja de animar y de recibir foco, y vuelve al terminar', async () => {
      const fixture = await montar();
      const intro = fixture.nativeElement.querySelector('.intro') as HTMLElement;
      expect(intro.classList).not.toContain('intro--fuera');

      await viaje(fixture).abrirCinematica(1);
      await fixture.whenStable();
      expect(intro.classList, 'tapada').toContain('intro--fuera');
      expect(intro.inert).toBe(true);

      viaje(fixture).alTerminarCinematica();
      await fixture.whenStable();
      expect(intro.classList, 'a la vista').not.toContain('intro--fuera');
      expect(intro.inert).toBe(false);
      fixture.destroy();
    });

    it('la hoja de una etapa también la tapa', async () => {
      const fixture = await montar();
      const intro = fixture.nativeElement.querySelector('.intro') as HTMLElement;

      expect(await abrirEtapa(fixture, 0), 'la hoja').toBeTruthy();
      expect(intro.classList).toContain('intro--fuera');
      fixture.destroy();
    });
  });

  it('las ondas del sol salen en dos rachas, al prender la radio y con el mensaje, sin loop', async () => {
    const fixture = await montar();
    const host: HTMLElement = fixture.nativeElement;
    const escena = host.querySelector<HTMLElement>('.ini')!;
    const anillos = [...host.querySelectorAll<HTMLElement>('.ini__radio i')];
    expect(anillos.length).toBe(4);
    const ondas = (): CSSAnimation[] => anillos.flatMap((a) => a.getAnimations() as CSSAnimation[]);
    const finitas = (): void => {
      for (const a of ondas()) {
        expect(a.effect!.getTiming().iterations, a.animationName).not.toBe(Infinity);
      }
    };

    escena.classList.add('ini--radio');
    expect(ondas().length).toBeGreaterThan(0);
    finitas();
    for (const a of ondas()) a.finish();

    // The message brings a burst of its own: the first one has already died out.
    escena.classList.replace('ini--radio', 'ini--oye');
    const mensaje = ondas();
    expect(mensaje.length).toBe(4);
    for (const a of mensaje) expect(a.playState).toBe('running');
    // One after another, not four at once.
    expect(new Set(mensaje.map((a) => a.effect!.getTiming().delay)).size).toBe(4);
    finitas();
    for (const a of mensaje) a.finish();

    // Her reply does not bring a third one.
    escena.classList.replace('ini--oye', 'ini--responde');
    expect(ondas().filter((a) => a.playState === 'running')).toEqual([]);
    fixture.destroy();
  });

  describe('pausa de la vida de fondo (WCAG 2.2.2)', () => {
    const CLAVE = 'signals-pausa';
    let estilo: HTMLStyleElement;

    beforeEach(() => {
      localStorage.removeItem(CLAVE);
      estilo = document.createElement('style');
      estilo.textContent =
        '@keyframes prueba-loop { to { transform: rotate(1turn); } }' +
        '@keyframes prueba-entrada { from { opacity: 0; } }';
      document.head.appendChild(estilo);
    });
    afterEach(() => {
      localStorage.removeItem(CLAVE);
      estilo.remove();
    });

    /** El botón de la pausa, en la colina junto al sonido. */
    const boton = (host: HTMLElement): HTMLButtonElement =>
      host.querySelector<HTMLButtonElement>('.ini__ajustes .tusi__ov-pausa')!;

    /** Un elemento con una animación CSS, colgado dentro de la vista. */
    function animado(padre: Element, animacion: string): Animation {
      const el = document.createElement('div');
      el.style.animation = animacion;
      padre.appendChild(el);
      return el.getAnimations()[0];
    }

    /** `animationstart` visto desde `document`: burbujea después del handler de la pausa. */
    const arranco = (animacion: Animation): Promise<void> =>
      new Promise((listo) => {
        const el = (animacion.effect as KeyframeEffect).target;
        const alArrancar = (e: Event): void => {
          if (e.target !== el) return;
          document.removeEventListener('animationstart', alArrancar);
          listo();
        };
        document.addEventListener('animationstart', alArrancar);
      });

    it('detiene los loops, termina las entradas y no toca lo que el jugador abrió encima', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const loop = animado(host, 'prueba-loop 1s linear infinite');
      // Una entrada que arranca invisible: congelada en su primer cuadro no se vería nunca.
      const entrada = animado(host, 'prueba-entrada 10s both');
      const cinematica = host.appendChild(document.createElement('app-cinematica'));
      const encima = animado(cinematica, 'prueba-entrada 10s both');

      expect(boton(host).textContent).toContain('toca para pausar');
      boton(host).click();
      fixture.detectChanges();
      expect(boton(host).textContent, 'la etiqueta dice lo que hace').toContain(
        'toca para reanudar',
      );
      expect(host.classList).toContain('fondo-en-pausa');
      const quieto = loop.currentTime;
      await new Promise((r) => setTimeout(r, 120));
      expect(loop.currentTime, 'loop').toBe(quieto);
      expect(entrada.playState, 'entrada').toBe('finished');
      expect(encima.playState, 'cinemática').toBe('running');

      boton(host).click();
      expect(host.classList).not.toContain('fondo-en-pausa');
      expect(loop.playbackRate, 'loop reanudado').toBe(1);
      fixture.destroy();
    });

    it('no termina lo que sigue al scroll: el aviso de "más abajo" no es vida de fondo', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const hoja = host.appendChild(document.createElement('div'));
      hoja.style.cssText = 'overflow-y: auto; height: 40px';
      const aviso = hoja.appendChild(document.createElement('div'));
      aviso.style.cssText =
        'height: 400px; animation: prueba-entrada linear both; animation-timeline: scroll(nearest block)';
      const animacion = aviso.getAnimations()[0];

      boton(host).click();
      expect(animacion.playState, 'sigue al scroll').not.toBe('finished');
      boton(host).click();
      fixture.destroy();
    });

    it('se guarda al elegirla y se borra al sacarla', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;

      boton(host).click();
      expect(localStorage.getItem(CLAVE)).toBe('1');
      boton(host).click();
      expect(localStorage.getItem(CLAVE)).toBeNull();
      fixture.destroy();
    });

    it('reanudar no revive un loop que el CSS canceló mientras duraba la pausa', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const loop = animado(host, 'prueba-loop 1s linear infinite');

      boton(host).click();
      // Como el halo de algo que deja de estar en pantalla: el CSS le saca la animación.
      (loop.effect as KeyframeEffect).target!.setAttribute('style', 'animation: none');
      expect(loop.playState).toBe('idle');
      boton(host).click();
      expect(loop.playState, 'sigue cancelado').toBe('idle');
      fixture.destroy();
    });

    it('después de una pausa, la pestaña oculta sigue congelando por CSS', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const loop = animado(host, 'prueba-loop 1s linear infinite');

      boton(host).click();
      boton(host).click();
      host.classList.add('anims-frozen'); // lo que pone la pausa con `document.hidden`
      expect(loop.playState).toBe('paused');
      host.classList.remove('anims-frozen');
      fixture.destroy();
    });

    it('lo que arranca con la pausa puesta ya nace quieto', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      boton(host).click();

      const entrada = animado(host, 'prueba-entrada 10s both');
      await arranco(entrada);
      expect(entrada.playState).toBe('finished');
      fixture.destroy();
    });

    it('se recuerda entre visitas', async () => {
      localStorage.setItem(CLAVE, '1');
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const loop = animado(host, 'prueba-loop 1s linear infinite');
      await hasta(() => loop.playbackRate === 0); // la pausa guardada frena el loop

      expect(host.classList).toContain('fondo-en-pausa');
      expect(boton(host).textContent).toContain('toca para reanudar');
      expect(loop.playbackRate).toBe(0);
      fixture.destroy();
    });
  });

  describe('la colina no baja (ADR 0019)', () => {
    it('una flecha libre no mueve el escenario', async () => {
      const fixture = await montar();
      const stage = fixture.nativeElement.querySelector('#stage') as HTMLElement;
      const antes = stage.scrollTop;

      const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
      window.dispatchEvent(e);
      await new Promise((r) => setTimeout(r, 700)); // más que el glide más largo que había (620 ms)

      expect(stage.scrollTop).toBe(antes);
      expect(e.defaultPrevented).toBe(false);
      fixture.destroy();
    });
  });

  describe('la hoja de una etapa', () => {
    /**
     * Once the screen is mounted, the ships and the circuit measure with `ResizeObserver`, and the
     * browser reports through `window.onerror` when a measurement is deferred to the next frame.
     * That is not a failure: the measurement still arrives. Every other uncaught error counts as a
     * failure of the spec. The report lands a frame after the measurement, so a few frames go by
     * before counting.
     */
    const sinElAvisoDelResizeObserver = (cuerpo: () => Promise<void>) => async () => {
      const errores: unknown[] = [];
      const anotar = (e: ErrorEvent) => errores.push(e.error ?? e.message);
      window.addEventListener('error', anotar);
      try {
        await cuerpo();
        for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r));
      } finally {
        window.removeEventListener('error', anotar);
      }
      const excepciones = errores.filter(
        (error) => !String(error).includes('ResizeObserver loop completed'),
      );
      expect(excepciones, 'excepciones globales').toEqual([]);
    };

    it(
      'monta el componente REAL de la pantalla dentro de la .subhost, y renderiza algo',
      sinElAvisoDelResizeObserver(async () => {
        const fixture = await montar();
        const subhost = await abrirEtapa(fixture, 0);
        expect(subhost).toBeTruthy();
        // La pantalla llega diferida: se espera la carga, no se da por vacía antes.
        await hasta(() => subhost.childElementCount > 0);

        expect(
          subhost.childElementCount,
          'la hoja se montó vacía: el montaje degrada sin ruido',
        ).toBeGreaterThan(0);
        expect(
          subhost.textContent?.trim().length,
          'el componente montó pero no pintó nada',
        ).toBeGreaterThan(0);

        fixture.destroy();
      }),
    );

    it(
      'al destruir se lleva el componente montado pero NO la .subhost que lo aloja',
      sinElAvisoDelResizeObserver(async () => {
        const fixture = await montar();
        const subhost = await abrirEtapa(fixture, 0);
        await hasta(() => subhost.childElementCount > 0);
        const montado = subhost.firstElementChild;

        expect(montado).toBeTruthy();

        fixture.destroy();

        // El disposer usa un nodo propio justamente para no borrar la .subhost.
        expect(subhost.contains(montado)).toBe(false);
      }),
    );

    it(
      'con una página montada ya pide la siguiente, y no la que no se ve',
      sinElAvisoDelResizeObserver(async () => {
        const [primera, segunda, tercera] = signalsRoutesTree[1].subLevels!;
        const pedidos = [primera, segunda, tercera].map((sub) =>
          vi.spyOn(sub, 'loadComponent' as never),
        );
        const fixture = await montar();

        const subhost = await abrirEtapa(fixture, 1);
        await hasta(() => subhost.childElementCount > 0);

        expect(pedidos[0]).toHaveBeenCalled();
        expect(pedidos[1], 'la página 2 se pide con la 1 a la vista').toHaveBeenCalled();
        expect(pedidos[2]).not.toHaveBeenCalled();
        fixture.destroy();
      }),
    );

    it(
      'the crew that arrives after the first line flies in and learns who is talking',
      sinElAvisoDelResizeObserver(async () => {
        TestBed.configureTestingModule({ deferBlockBehavior: DeferBlockBehavior.Manual });
        const llegar = vi.spyOn(TripulacionComponent.prototype, 'llegar');
        const hablar = vi.spyOn(TripulacionComponent.prototype, 'hablar');
        const fixture = await montar();
        await abrirEtapa(fixture, 0);
        const host: HTMLElement = fixture.nativeElement;

        const quien = host.querySelector<HTMLElement>('.etapa__linea')?.dataset['quien'];
        expect(quien, 'the first line is already on screen').toBeTruthy();
        expect(host.querySelector('app-tripulacion'), 'not here yet').toBeNull();
        const alto = () => host.querySelector('.etapa__cielo')!.getBoundingClientRect().height;
        const reservado = alto();
        expect(reservado, 'its place is already there').toBeGreaterThan(0);

        for (const bloque of await fixture.getDeferBlocks()) {
          await bloque.render(DeferBlockState.Complete);
        }
        await fixture.whenStable();

        expect(host.querySelector('.etapa__cielo app-tripulacion')).not.toBeNull();
        expect(alto(), 'nothing moved').toBe(reservado);
        expect(llegar).toHaveBeenCalled();
        expect(hablar).toHaveBeenLastCalledWith(quien);
        fixture.destroy();
      }),
    );
  });

  describe('red de contención del boot', () => {
    it('con el arranque sano no muestra ningún cartel de error', async () => {
      const fixture = await montar();

      expect(fixture.componentInstance.bootFallo()).toBe(false);
      expect(fixture.nativeElement.querySelector('.boot-fallo')).toBeNull();

      fixture.destroy();
    });

    it('si el boot falla, la pantalla lo dice en vez de quedarse muerta', async () => {
      const fixture = await montar();

      fixture.componentInstance.bootFallo.set(true);
      fixture.detectChanges();

      const cartel = fixture.nativeElement.querySelector('.boot-fallo') as HTMLElement;
      expect(cartel, 'no hay fallback declarativo').toBeTruthy();
      expect(cartel.getAttribute('role')).toBe('alert');
      expect(cartel.textContent).toContain('no pudo arrancar');
      expect(cartel.querySelector('button'), 'sin salida para el usuario').toBeTruthy();

      fixture.destroy();
    });
  });

  describe('contrato de teardown', () => {
    it('después de destruir no queda ningún rAF pidiendo cuadros', async () => {
      // The test supplies the frames and looks at what is left requested. Counting requests over
      // 250 ms of real time credited the view with frames from any other code on the test page,
      // and missed a frame the teardown forgot to cancel, because that one asks for no other.
      const cuadros = cuadrosFalsos();
      const fixture = await montar();
      // The start screen draws no frames of its own: something has to be animating to cut it.
      await abrirEtapa(fixture, 1);
      fixture.nativeElement
        .querySelector('.prologo__manual')
        .dispatchEvent(
          new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 40, clientY: 40 }),
        );
      expect(
        cuadros.pendientes(),
        'con algo animando hay cuadros pedidos: sin eso no hay nada que cortar',
      ).toBeGreaterThan(0);

      fixture.destroy();
      // Destruir le avisa al scheduler zoneless de Angular, que pide un cuadro y lo cancela en su
      // propio setTimeout(0), agendado antes que este: al volver, lo pendiente es solo de la vista.
      await new Promise((r) => setTimeout(r));

      expect(cuadros.pendientes(), 'la vista sigue animando aunque ya no existe').toBe(0);
    });

    it('la mirada que pidió el mouse no queda pidiendo su cuadro', async () => {
      const fixture = await montar();
      await abrirEtapa(fixture, 1);
      const cuadros = cuadrosFalsos();
      const hoja = fixture.nativeElement.querySelector('.prologo__manual') as HTMLElement;
      hoja.dispatchEvent(
        new PointerEvent('pointermove', { pointerType: 'mouse', clientX: 40, clientY: 40 }),
      );
      expect(
        cuadros.pendientes(),
        'mover el mouse sobre la etapa pide un cuadro para la mirada',
      ).toBeGreaterThan(0);

      fixture.destroy();
      await new Promise((r) => setTimeout(r));

      expect(cuadros.pendientes()).toBe(0);
    });

    it('al irse corta la voz que estaba sonando', async () => {
      const fixture = await montar();
      const callar = vi.spyOn(sonido(), 'callar');
      fixture.destroy();
      expect(callar).toHaveBeenCalled();
    });

    it('devuelve todos los listeners globales que tomó', async () => {
      // Solo los que toma la vista. `popstate`/`hashchange` son del Router de Angular, que vive
      // más allá de esta vista y los suelta con el entorno de test, no con `fixture.destroy()`:
      // incluirlos haría fallar el test por algo que no es responsabilidad de este módulo.
      const DE_LA_VISTA = ['keydown', 'resize', 'load', 'visibilitychange', 'wheel', 'touchmove'];
      const objetivos = [window, document] as const;
      const tomados = new Map<string, number>();
      const originales = objetivos.map((o) => [o.addEventListener, o.removeEventListener] as const);

      const clave = (o: unknown, tipo: string) => `${o === window ? 'window' : 'document'}:${tipo}`;

      objetivos.forEach((o, i) => {
        const [add, remove] = originales[i];
        o.addEventListener = function (tipo: string, ...resto: unknown[]) {
          tomados.set(clave(o, tipo), (tomados.get(clave(o, tipo)) ?? 0) + 1);
          return (add as (...a: unknown[]) => void).call(o, tipo, ...resto);
        } as typeof o.addEventListener;
        o.removeEventListener = function (tipo: string, ...resto: unknown[]) {
          tomados.set(clave(o, tipo), (tomados.get(clave(o, tipo)) ?? 0) - 1);
          return (remove as (...a: unknown[]) => void).call(o, tipo, ...resto);
        } as typeof o.removeEventListener;
      });

      try {
        const fixture = await montar();
        fixture.destroy();

        const sinDevolver = [...tomados]
          .filter(([k, saldo]) => saldo > 0 && DE_LA_VISTA.includes(k.split(':')[1]))
          .map(([k]) => k);
        expect(sinDevolver, 'listeners que quedaron colgados sobre una vista destruida').toEqual(
          [],
        );
      } finally {
        objetivos.forEach((o, i) => {
          o.addEventListener = originales[i][0] as typeof o.addEventListener;
          o.removeEventListener = originales[i][1] as typeof o.removeEventListener;
        });
      }
    });
  });

  describe('partida guardada', () => {
    const CLAVE = 'signals-cuaderno';
    let urlOriginal = '';

    beforeEach(() => {
      urlOriginal = location.pathname + location.search + location.hash;
      localStorage.removeItem(CLAVE);
    });
    afterEach(() => {
      history.replaceState(null, '', urlOriginal);
      localStorage.removeItem(CLAVE);
    });

    it('un desafío resuelto en una etapa escribe la partida con su concepto y su página', async () => {
      const fixture = await montar();
      const subhost = await abrirEtapa(fixture, 2);
      subhost.dispatchEvent(new CustomEvent('sistema-establecido', { bubbles: true }));

      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.establecidos).toEqual(['2/0']);

      fixture.destroy();
    });

    it('lo establecido en otra visita se conserva al anotar lo nuevo', async () => {
      localStorage.setItem(
        CLAVE,
        JSON.stringify({
          v: 4,
          establecidos: ['0/1'],
          cinematicas: [],
          prologo: true,
          punto: null,
        }),
      );
      const fixture = await montar();
      const subhost = await abrirEtapa(fixture, 2);
      subhost.dispatchEvent(new CustomEvent('sistema-establecido', { bubbles: true }));

      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.establecidos).toEqual(['0/1', '2/0']);
      fixture.destroy();
    });

    it('un desafío de la historia (el manual, el árbol) no marca nada en el viaje', async () => {
      const fixture = await montar();
      // Las hojas del prólogo viven adentro del escenario, no en una etapa.
      const hoja = document.createElement('section');
      fixture.nativeElement.querySelector('#stage').append(hoja);
      hoja.dispatchEvent(new CustomEvent('sistema-establecido', { bubbles: true }));

      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.establecidos ?? []).toEqual([]);
      fixture.destroy();
    });

    it('al recargar sin link, una partida que quedó en la molécula sigue en la colina', async () => {
      localStorage.setItem(
        CLAVE,
        JSON.stringify({
          v: 4,
          establecidos: [],
          cinematicas: [],
          prologo: true,
          punto: { lugar: 'recorrido', concepto: 9, sub: -1 },
        }),
      );
      history.replaceState(null, '', location.pathname);
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      await new Promise((listo) => setTimeout(listo, 300));
      // La historia es una sola: nada se abre hasta que se entra desde la colina.
      expect(host.querySelector('.manual-suelto')).toBeNull();
      expect(host.querySelector('app-cinematica')).toBeNull();
      expect(location.search).not.toContain('nivel');
      fixture.destroy();
    });

    it('a double click, or a held Enter, asks before erasing the saved game but never says yes', async () => {
      const fixture = await montar();
      const vista = fixture.componentInstance as unknown as {
        pedirEmpezarDeCero(): void;
        empezarDeCero(): void;
        confirmandoBorrado(): boolean;
      };
      const borrar = vi.spyOn(vista, 'empezarDeCero').mockReturnValue(undefined);
      const ahora = vi.spyOn(performance, 'now');
      const pedirEn = (ms: number): void => {
        ahora.mockReturnValue(ms);
        vista.pedirEmpezarDeCero();
      };

      for (const ms of [10_000, 10_120, 10_500, 10_900, 11_300]) pedirEn(ms);
      expect(vista.confirmandoBorrado()).toBe(true);
      expect(borrar).not.toHaveBeenCalled();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(vista.confirmandoBorrado()).toBe(false);

      pedirEn(20_000);
      pedirEn(21_000);
      expect(borrar).toHaveBeenCalledOnce();
      ahora.mockRestore();
      fixture.destroy();
    });

    it('solving stays silent: the coins are counted when the next chapter opens (ADR 0039)', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const subhost = await abrirEtapa(fixture, 0);
      subhost.dispatchEvent(new CustomEvent('sistema-establecido', { bubbles: true }));
      await fixture.whenStable();
      expect(host.querySelector('app-contador-de-monedas')).toBeNull();

      await abrirEtapa(fixture, 1);
      await vi.waitFor(() =>
        expect(host.querySelector('app-contador-de-monedas')?.textContent).toContain('1 moneda'),
      );
      fixture.destroy();
    });

    it('a chapter with a building goes by the base, and leaving pays the trip once (ADR 0045)', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const salir = async (): Promise<void> => {
        const pasa = viaje(fixture).pasarPorLaBase(0, 2);
        // A deferred block is in the DOM before its first update: the plate says it is ready.
        await vi.waitFor(() => expect(host.querySelector('.base__placa')).not.toBeNull());
        expect(host.querySelector('.telon')).toBeNull();
        host.querySelector<HTMLButtonElement>('.base__viajar')!.click();
        await pasa;
        await fixture.whenStable();
      };
      for (let vez = 0; vez < 2; vez++) {
        await salir();
        const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
        expect(guardado.viajes).toEqual([2]);
        expect(host.querySelector('app-base')).toBeNull();
        // The night waits for the cinematic, and leaves with it.
        expect(host.querySelector('.telon')).not.toBeNull();
        await viaje(fixture).abrirCinematica(2);
        await fixture.whenStable();
        viaje(fixture).alTerminarCinematica();
        await fixture.whenStable();
        expect(host.querySelector('.telon')).toBeNull();
      }
      fixture.destroy();
    });

    it('who flew to the next planet does not see its cinematic: the trip told it', async () => {
      const fixture = await montar();
      const host: HTMLElement = fixture.nativeElement;
      const pasa = viaje(fixture).pasarPorLaBase(0, 2);
      await vi.waitFor(() => expect(host.querySelector('.base__placa')).not.toBeNull());
      viaje(fixture).salirDeLaBase('volando');
      expect(await pasa).toBe(true);
      await fixture.whenStable();
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.viajes).toEqual([2]);
      expect(guardado.cinematicas).toEqual([2]);
      expect(host.querySelector('.telon')).toBeNull();
      fixture.destroy();
    });

    it('a chapter without a building goes straight on', async () => {
      const fixture = await montar();
      await viaje(fixture).pasarPorLaBase(3, 5);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('app-base')).toBeNull();
      expect(JSON.parse(localStorage.getItem(CLAVE) ?? '{}').viajes ?? []).toEqual([]);
      fixture.destroy();
    });

    it('abrir otra página de la etapa la escribe en la barra y en la partida', async () => {
      const fixture = await montar();
      void viaje(fixture).leerEtapa(3, 1);
      await fixture.whenStable();

      // El concepto 3 es el capítulo 4, y la página 1 es su segundo sub-nivel. La barra es la de
      // Angular: en TestBed no es la del navegador.
      const barra = TestBed.inject(Location).path();
      expect(parseWhereQuery(barra.slice(barra.indexOf('?')))).toEqual({ concept: 4, sub: 2 });
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.viaje).toEqual({ concepto: 3, pagina: 1 });
      fixture.destroy();
    });

    it('en el último cuadro la barra ya no dice ninguna página: recargar vuelve a él', async () => {
      const fixture = await montar();
      void viaje(fixture).leerEtapa(10, 0);
      await fixture.whenStable();
      expect(TestBed.inject(Location).path()).toContain('nivel=11');

      void viaje(fixture).mostrarElFin();
      await fixture.whenStable();

      expect(TestBed.inject(Location).path()).not.toContain('nivel');
      fixture.destroy();
    });

    it('un link a un capítulo guarda el viaje en su cinemática', async () => {
      history.replaceState(null, '', `${location.pathname}?nivel=4`);
      const fixture = await montar();
      await hasta(() => localStorage.getItem(CLAVE) !== null);

      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      // `nivel` es el número de capítulo, no la posición: el 4 es el cuarto concepto desde 0 = 3.
      expect(guardado.punto).toEqual({ lugar: 'viaje' });
      expect(guardado.viaje).toEqual({ concepto: 3, pagina: -1 });
      fixture.destroy();
    });

    it('con una partida rota arranca igual, y el link la reemplaza por una sana', async () => {
      localStorage.setItem(CLAVE, '{esto no es json');
      history.replaceState(null, '', `${location.pathname}?nivel=11`);
      const fixture = await montar();
      await hasta(() => localStorage.getItem(CLAVE)?.startsWith('{"v"') ?? false);

      expect(fixture.componentInstance.bootFallo()).toBe(false);
      const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
      expect(guardado.establecidos).toEqual([]);
      expect(guardado.viaje).toEqual({ concepto: 10, pagina: -1 });

      fixture.destroy();
    });
  });
});
