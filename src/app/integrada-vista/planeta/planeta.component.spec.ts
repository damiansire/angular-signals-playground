import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { PlanetaComponent } from './planeta.component';

async function abrir(desde?: string): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(desde ? { desde } : {}) } },
      },
    ],
  });
  const f = TestBed.createComponent(PlanetaComponent);
  document.body.appendChild(f.nativeElement);
  await f.whenStable();
  return f.nativeElement as HTMLElement;
}

describe('PlanetaComponent', () => {
  it('abre a la mañana, con la casa arriba y el huerto plantado', async () => {
    const el = await abrir();
    expect(el.querySelector<HTMLElement>('.pl__mundo')!.style.transform).toMatch(/^rotate\(0/);
    expect(el.querySelectorAll('.pl__brota')).toHaveLength(4);
  });

  it('abierto en la piedra, el planeta ya giró hasta ahí; algo que no existe abre a la mañana', async () => {
    const giro = (el: HTMLElement): string =>
      el.querySelector<HTMLElement>('.pl__mundo')!.style.transform;
    expect(giro(await abrir('escuchar'))).toBe('rotate(238deg)');
    TestBed.resetTestingModule();
    expect(giro(await abrir('volar'))).toMatch(/^rotate\(0/);
  });

  it('la música no arranca sola: espera el botón', async () => {
    const el = await abrir();
    expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Escuchar la música');
  });

  it('el botón hace llover y para: el día se nubla, suena su tema y el arcoíris sale al final', async () => {
    const el = await abrir();
    const boton = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    expect(boton.getAttribute('aria-label')).toBe('Hacer llover');

    boton.click();
    await vi.waitFor(() => expect(boton.getAttribute('aria-label')).toBe('Que pare la lluvia'));
    expect(el.querySelector('.pl__tema')!.textContent).not.toBe('La cajita de Angie');
    expect(el.querySelector('.pl__arcoiris--sale')).toBeNull();

    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.pl__arcoiris--sale')).not.toBeNull());
    expect(el.querySelector('.pl__tema')!.textContent).toBe('La cajita de Angie');
    expect(el.querySelector('.pl__tocar')!.getAttribute('aria-label')).toBe('Escuchar la música');
  });

  it('el tema de otro autor muestra su crédito mientras suena, y los del juego no', async () => {
    vi.spyOn(window, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response(null, { headers: { 'content-type': 'audio/mpeg' } })),
    );
    const el = await abrir();
    const credito = () => el.querySelector<HTMLAnchorElement>('.pl__credito');
    const boton = (clase: string) => el.querySelector<HTMLButtonElement>(clase)!;

    boton('.pl__tocar').click();
    await vi.waitFor(() =>
      expect(boton('.pl__tocar').getAttribute('aria-label')).toBe('Pausar la música'),
    );
    expect(credito()).toBeNull();

    boton('.pl__llover').click();
    await vi.waitFor(() => expect(credito()).not.toBeNull());
    expect(credito()!.textContent).toContain('RainZen Lofi');
    expect(credito()!.href).toContain('youtube.com/watch?v=DvfSPb8VWC4');

    boton('.pl__llover').click();
    await vi.waitFor(() => expect(credito()).toBeNull());
  });

  it('con la lluvia Angie termina en su ventana, con la taza, y al parar la ventana se va', async () => {
    const el = await abrir();
    const boton = el.querySelector<HTMLButtonElement>('.pl__llover')!;
    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.vl__angie .taza')).not.toBeNull(), 9000);
    boton.click();
    await vi.waitFor(() => expect(el.querySelector('.vl__angie .taza')).toBeNull(), 4000);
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
