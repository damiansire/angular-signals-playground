import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { sonido } from '../../libs/sonido';
import { LLEGA_DE_LA_ELECCION } from './llegada';
import { NAVIDAD } from './navidad';
import { MUSICA_EMISORAS } from '../musica-emisoras';
import { NAVIDENAS, PlanetaComponent, TEMAS } from './planeta.component';

async function abrir(desde?: string, info?: string, navidad = false): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      // Not the day the tests run: each one says whether it is Christmas.
      { provide: NAVIDAD, useValue: navidad },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(desde ? { desde } : {}) } },
      },
    ],
  });
  if (info) {
    // The screen reads it while the navigation that brings it is still going on.
    Object.defineProperty(TestBed.inject(Router), 'currentNavigation', {
      value: signal({ extras: { info } }),
    });
  }
  const f = TestBed.createComponent(PlanetaComponent);
  document.body.appendChild(f.nativeElement);
  await f.whenStable();
  return f.nativeElement as HTMLElement;
}

describe('PlanetaComponent', () => {
  // The rain's theme is on another server: no test goes out to get it.
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'src', 'set').mockImplementation(() => undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  });

  it('the radio bar turns off the sound effects alone: the music stays on', async () => {
    const el = await abrir();
    const efectos = el.querySelector<HTMLButtonElement>('.pl__efectos')!;
    const conSonido = sonido().activo();
    try {
      sonido().alternarEfectos(true);
      efectos.click();
      await vi.waitFor(() => expect(efectos.getAttribute('aria-pressed')).toBe('false'));
      expect(sonido().efectosActivos()).toBe(false);
      expect(sonido().activo()).toBe(conSonido);
    } finally {
      sonido().alternarEfectos(true);
    }
  });

  it('abre a la mañana, con la casa arriba y el huerto plantado', async () => {
    const el = await abrir();
    expect(el.querySelector<HTMLElement>('.pl__mundo')!.style.transform).toMatch(/^rotate\(0/);
    expect(el.querySelectorAll('.pl__brota')).toHaveLength(4);
  });

  it('abierto en la piedra, el planeta ya giró hasta ahí; algo que no existe abre a la mañana', async () => {
    const giro = (el: HTMLElement): string =>
      el.querySelector<HTMLElement>('.pl__mundo')!.style.transform;
    expect(giro(await abrir('escuchar'))).toBe('rotate(248deg)');
    TestBed.resetTestingModule();
    expect(giro(await abrir('volar'))).toMatch(/^rotate\(0/);
  });

  it('a la mañana la rosa está tapada y el volcán con hollín; más tarde ya los atendió', async () => {
    const estado = (el: HTMLElement) => ({
      tapada: !el.querySelector('.pl__campana--aparte'),
      humoNegro: el.querySelectorAll('.pl__bocanada--negra').length,
    });
    // Only the volcano she sweeps smokes black: the three puffs of one chimney.
    expect(estado(await abrir())).toEqual({ tapada: true, humoNegro: 3 });
    TestBed.resetTestingModule();
    expect(estado(await abrir('comer'))).toEqual({ tapada: false, humoNegro: 0 });
  });

  it('el número de la casa, en hexadecimal, es el del asteroide', async () => {
    const numero = (await abrir()).querySelector('.pl__numero')!.textContent;
    expect(Number(numero).toString(16)).toBe('b612');
  });

  it('el banquito es uno solo: en el suelo, o en su mano cuando lo lleva', async () => {
    const el = await abrir('atardecer');
    expect(el.querySelectorAll('[appBanquito]')).toHaveLength(1);
    expect(el.querySelector('.pl__mundo [appBanquito]')).not.toBeNull();
    await vi.waitFor(() => expect(el.querySelector('.pl__angie [appBanquito]')).not.toBeNull(), {
      timeout: 12_000,
    });
    expect(el.querySelector('.pl__mundo [appBanquito]')).toBeNull();
  }, 15_000);

  it('habla inglés: cada canción tiene su nombre y la página su idioma, que devuelve al irse', async () => {
    const enCastellano = new Set(
      Object.values(MUSICA_EMISORAS).flatMap((m) => m.emisoras.map((e) => e.nombre)),
    );
    expect([...TEMAS, ...NAVIDENAS].filter((t) => enCastellano.has(t.nombre))).toEqual([]);
    document.documentElement.lang = 'es';
    await abrir();
    expect(document.documentElement.lang).toBe('en');
    TestBed.resetTestingModule();
    expect(document.documentElement.lang).toBe('es');
  });

  it('la música no arranca sola: espera el botón', async () => {
    const el = await abrir();
    expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Play the music');
  });

  it('viniendo de elegirla, la música ya suena y ella va camino a su rosa', async () => {
    const el = await abrir(undefined, LLEGA_DE_LA_ELECCION);
    await vi.waitFor(() =>
      expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Pause the music'),
    );
    const giro = el.querySelector<HTMLElement>('.pl__mundo')!.style.transform;
    const grados = Number(/rotate\((-?[\d.]+)deg\)/.exec(giro)![1]);
    expect(grados).toBeGreaterThanOrEqual(-37);
    expect(grados).toBeLessThan(-11);
  });

  it('el botón hace llover y para: el día se nubla, suena su tema y el arcoíris sale al final', async () => {
    const el = await abrir();
    const boton = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    expect(boton.getAttribute('aria-pressed')).toBe('false');

    boton.click();
    await vi.waitFor(() => expect(boton.getAttribute('aria-pressed')).toBe('true'));
    // The state is told by aria-pressed alone: a name that changes with it would say it twice.
    expect(boton.getAttribute('aria-label')).toBe('Rain');
    expect(el.querySelector('.pl__tema')!.textContent).not.toBe("Angie's Music Box");
    expect(el.querySelector('.pl__arcoiris--sale')).toBeNull();

    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.pl__arcoiris--sale')).not.toBeNull());
    expect(el.querySelector('.pl__tema')!.textContent).toBe("Angie's Music Box");
    expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Play the music');
  });

  it('el sol está puesto con el cielo despejado, y tocarlo para la lluvia', async () => {
    const el = await abrir();
    const sol = el.querySelector<HTMLButtonElement>('.pl__despejar')!;
    const llover = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    expect(sol.classList).toContain('pl__clima--puesto');

    llover.click();
    await vi.waitFor(() => expect(sol.classList).not.toContain('pl__clima--puesto'));
    expect(sol.getAttribute('aria-pressed')).toBe('false');

    sol.click();
    await vi.waitFor(() => expect(llover.getAttribute('aria-pressed')).toBe('false'));
    expect(sol.classList).toContain('pl__clima--puesto');
    expect(el.querySelector('.pl__arcoiris--sale')).not.toBeNull();
  });

  it('el tema de otro autor muestra su crédito mientras suena, y los del juego no', async () => {
    const el = await abrir();
    const credito = () => el.querySelector<HTMLAnchorElement>('.pl__credito');
    const boton = (clase: string) => el.querySelector<HTMLButtonElement>(clase)!;

    boton('.pl__tocar').click();
    await vi.waitFor(() =>
      expect(boton('.pl__tocar').getAttribute('aria-label')).toBe('Pause the music'),
    );
    expect(credito()).toBeNull();

    boton('.pl__llover').click();
    await vi.waitFor(() => expect(credito()).not.toBeNull());
    expect(credito()!.textContent).toContain('RainZen Lofi');
    expect(credito()!.href).toContain('youtube.com/watch?v=DvfSPb8VWC4');

    boton('.pl__llover').click();
    await vi.waitFor(() => expect(credito()).toBeNull());
  });

  it('si el tema de la lluvia no se puede oír, llueve con el del manual y sin crédito', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('sin conexión'));
    // A click made by a test does not let the page sound: the output is given already running.
    const ctx = new AudioContext();
    Object.defineProperty(ctx, 'state', { value: 'running' });
    vi.spyOn(sonido(), 'salidaDeMusica').mockReturnValue({ ctx, salida: ctx.createGain() });
    const el = await abrir();
    el.querySelector<HTMLButtonElement>('.pl__llover')!.click();
    await vi.waitFor(
      () => expect(el.querySelector('.pl__tema')!.textContent).toBe('Lo-fi to Study To'),
      4000,
    );
    expect(el.querySelector('.pl__credito')).toBeNull();
    expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Pause the music');
  });

  it('con la lluvia Angie termina en su ventana, con la taza, y al parar la ventana se va', async () => {
    const el = await abrir();
    const boton = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.vl__angie .taza')).not.toBeNull(), 9000);
    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.vl__angie .taza')).toBeNull(), 4000);
  }, 15_000);

  it('fuera de la Navidad no hay nieve, ni gorro, ni canciones navideñas en la radio', async () => {
    const el = await abrir();
    expect(el.querySelector('.pl__nevar')).toBeNull();
    expect(el.querySelector('.gorro')).toBeNull();
    expect(el.querySelectorAll('#pl-temas li').length).toBe(TEMAS.length);
  });

  it('en Navidad la radio suma las canciones de la nieve al final', async () => {
    const el = await abrir(undefined, undefined, true);
    const nombres = [...el.querySelectorAll('#pl-temas li')].map((li) => li.textContent!.trim());
    expect(nombres.slice(TEMAS.length)).toEqual(NAVIDENAS.map((t) => t.nombre));
  });

  it('en Navidad Angie lleva su gorro y la casa no tiene luces', async () => {
    const el = await abrir(undefined, undefined, true);
    expect(el.querySelector('.pl__angie .gorro')).not.toBeNull();
    expect(el.querySelector('[appFoco]')).toBeNull();
  });

  it('la nieve trae su lo-fi navideño, marcado en la radio, y no su crédito; al parar no hay arcoíris', async () => {
    const el = await abrir(undefined, undefined, true);
    const nevar = el.querySelector<HTMLButtonElement>('.pl__nevar')!;
    expect(nevar.getAttribute('aria-pressed')).toBe('false');

    nevar.click();
    await vi.waitFor(() => expect(nevar.getAttribute('aria-pressed')).toBe('true'));
    expect(el.querySelector('.pl__tema')!.textContent).toBe('Christmas Lo-fi');
    expect(el.querySelector('[aria-current="true"]')!.textContent).toContain('Christmas Lo-fi');
    expect(el.querySelector('.pl__credito')).toBeNull();
    expect(el.querySelector('.pl__copos')).not.toBeNull();
    expect(el.querySelector('.pl__cortina')).toBeNull();

    nevar.click();
    await vi.waitFor(() => expect(nevar.getAttribute('aria-pressed')).toBe('false'));
    expect(el.querySelector('.pl__arcoiris--sale')).toBeNull();
  });

  it('de la lluvia a la nieve cambia lo que cae sin que pare: el cielo sigue cerrado', async () => {
    const el = await abrir(undefined, undefined, true);
    el.querySelector<HTMLButtonElement>('.pl__llover')!.click();
    await vi.waitFor(() => expect(el.querySelector('.pl__cortina')).not.toBeNull());
    el.querySelector<HTMLButtonElement>('.pl__nevar')!.click();
    await vi.waitFor(() => expect(el.querySelector('.pl__copos')).not.toBeNull());
    expect(el.querySelector('.pl__nubarron--llega.pl__nubarron--de-nieve')).not.toBeNull();
    expect(el.querySelector('.pl__llover')!.getAttribute('aria-pressed')).toBe('false');
    expect(el.querySelector('.pl__tema')!.textContent).toBe('Christmas Lo-fi');
  });

  it('con la nieve Angie va a su ventana sin la hoja, y la ventana es la navideña', async () => {
    const el = await abrir(undefined, undefined, true);
    el.querySelector<HTMLButtonElement>('.pl__nevar')!.click();
    await new Promise((ok) => setTimeout(ok, 600));
    expect(el.querySelector('.pl__angie .pl__regadera')).toBeNull();
    await vi.waitFor(() => expect(el.querySelector('.vl__angie .gorro')).not.toBeNull(), 9000);
    expect(el.querySelector('app-ventana-con-lluvia [appCorona]')).not.toBeNull();
    expect(el.querySelector('app-ventana-con-lluvia [appArbolito]')).not.toBeNull();
    expect(el.querySelector('.vl__corre')).toBeNull();
  }, 15_000);

  it('parando justo antes de que llegue a la ventana, la ventana no se abre', async () => {
    const el = await abrir();
    const boton = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    boton.click();
    await new Promise((ok) => setTimeout(ok, 1200));
    boton.click();
    await new Promise((ok) => setTimeout(ok, 3500));
    expect(el.querySelector('app-ventana-con-lluvia')).toBeNull();
  }, 15_000);
});
