import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SISTEMA_ESTABLECIDO } from '../../libs/manipulable-challenge';
import { HUECOS_DEL_PROLOGO } from '../operadores-del-prologo';
import { HojaDelHuecoComponent } from './hoja-del-hueco.component';

describe('la nave abierta del minijuego de operadores', () => {
  beforeEach(() => {
    // Without motion every trip is over at once, and what is left is what the player sees.
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });

  async function abrir(cual: number) {
    const fixture = TestBed.createComponent(HojaDelHuecoComponent);
    const host: HTMLElement = fixture.nativeElement;
    host.style.cssText = 'position: fixed; width: 1200px; height: 700px';
    document.body.append(host);
    const hueco = HUECOS_DEL_PROLOGO[cual];
    fixture.componentRef.setInput('hueco', hueco);
    fixture.componentRef.setInput('paso', cual + 1);
    fixture.componentRef.setInput('total', 3);
    const establecido = vi.fn();
    const saltar = vi.fn();
    host.addEventListener(SISTEMA_ESTABLECIDO, establecido);
    fixture.componentInstance.saltar.subscribe(saltar);
    await fixture.whenStable();
    const pieza = (op: string) => host.querySelector<SVGGElement>(`[data-op="${op}"].na-pieza`)!;
    return {
      fixture,
      host,
      hueco,
      establecido,
      saltar,
      pieza,
      puestas: () =>
        [...host.querySelectorAll('.na-pieza[aria-pressed="true"]')].map((p) =>
          p.getAttribute('data-op'),
        ),
      codigo: () => host.querySelector('.na-codigo')!.textContent,
      ayuda: () => host.querySelector('.na-globo')?.textContent ?? null,
      poner: (op: string) => pieza(op).dispatchEvent(new MouseEvent('click', { bubbles: true })),
    };
  }

  it('abre con la pieza equivocada puesta, y la ayuda calla hasta que alguien juega', async () => {
    const n = await abrir(0);
    expect(n.puestas()).toEqual(['tap']);
    expect(n.codigo()).toBe('velocidad$.pipe(tap((v) => v * 2))');
    await new Promise((ok) => setTimeout(ok, 50));
    expect(n.ayuda()).toBeNull();
    expect(n.establecido).not.toHaveBeenCalled();
  });

  it('otra pieza equivocada: la otra nave dice qué hizo, y la historia no sigue', async () => {
    const n = await abrir(0);
    n.poner('filter');
    expect(n.puestas()).toEqual(['filter']);
    expect(n.codigo()).toContain('filter((v)');
    await vi.waitFor(() => expect(n.ayuda()).toContain('usa la cuenta para decidir si pasa'));
    expect(n.ayuda()).toContain(n.hueco.ayuda.nombre);
    expect(n.establecido).not.toHaveBeenCalled();
  });

  it('cada nave se arregla con su operador, y avisa una sola vez', async () => {
    for (const cual of [0, 1, 2]) {
      const n = await abrir(cual);
      n.poner(n.hueco.operador);
      await vi.waitFor(() => expect(n.establecido).toHaveBeenCalled(), { timeout: 3000 });
      n.poner('tap');
      n.poner(n.hueco.operador);
      await new Promise((ok) => setTimeout(ok, 50));
      expect(n.establecido).toHaveBeenCalledTimes(1);
      expect(n.ayuda(), 'acertar es en silencio').toBeNull();
      n.fixture.destroy();
    }
  });

  it('cambiar de pieza antes de que termine deja hablar solo a la última', async () => {
    const n = await abrir(2);
    n.poner('filter');
    n.poner('map');
    await vi.waitFor(() => expect(n.ayuda()).toContain('por la respuesta'));
    await new Promise((ok) => setTimeout(ok, 1300));
    expect(n.establecido, 'la que sirve quedó a mitad de camino').not.toHaveBeenCalled();
  });

  it('se puede saltar sin resolverla', async () => {
    const n = await abrir(1);
    n.host.querySelector<HTMLButtonElement>('.na-saltar')!.click();
    await vi.waitFor(() => expect(n.saltar).toHaveBeenCalledTimes(1));
    expect(n.establecido).not.toHaveBeenCalled();
  });

  it('con teclado: las piezas reciben el foco, y Enter o espacio las ponen', async () => {
    const n = await abrir(0);
    for (const [op, key] of [
      ['filter', 'Enter'],
      ['map', ' '],
    ]) {
      const tecla = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      expect(n.pieza(op).getAttribute('tabindex')).toBe('0');
      n.pieza(op).dispatchEvent(tecla);
      expect(tecla.defaultPrevented).toBe(true);
      expect(n.puestas()).toEqual([op]);
    }
  });

  it('el reloj del motor dice la meta, y quien escucha la página la oye', async () => {
    const n = await abrir(0);
    expect(n.host.querySelector('.sr-only')!.textContent).toContain(
      'Al motor tiene que llegar v * 2.',
    );
  });

  it('girar el teléfono cambia el encuadre y deja la misma pieza', async () => {
    const n = await abrir(0);
    n.poner('filter');
    const antes = n.host.querySelector('.na-escena')!.getAttribute('viewBox');
    n.host.style.width = '390px';
    await vi.waitFor(() =>
      expect(n.host.querySelector('.na-escena')!.getAttribute('viewBox')).not.toBe(antes),
    );
    expect(n.puestas()).toEqual(['filter']);
  });
});
