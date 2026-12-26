import { Component, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { conEstablecido, conViajePagado, PARTIDA_VACIA, type Partida } from '../../libs/partida';
import { signalsRoutesTree } from '../../signals/signals-routes-tree';
import { OBRAS } from '../../libs/la-base';
import { armarEscena, enElSuelo, ANGULOS } from './base-escena';
import { BaseComponent, type SalidaDeLaBase } from './base.component';

@Component({
  imports: [BaseComponent],
  template: `<app-base
    [partida]="partida()"
    [concepto]="concepto()"
    [destino]="concepto() + 2"
    [vistas]="vistas()"
    (cambio)="partida.set($event)"
    (viajar)="viajes.set(viajes() + 1); salida.set($event)"
  />`,
})
class DuenoComponent {
  readonly partida = signal<Partida>(PARTIDA_VACIA);
  readonly concepto = signal(0);
  readonly vistas = signal(0);
  readonly viajes = signal(0);
  readonly salida = signal<SalidaDeLaBase | null>(null);
}

const conPaginas = (concepto: number, paginas: readonly number[], p = PARTIDA_VACIA): Partida =>
  paginas.reduce((q, s) => conEstablecido(q, concepto, s), p);
const TESORERIA_ENTERA = conPaginas(0, [0, 1, 2, 3, 4, 5, 6]);

describe('BaseComponent', () => {
  let fixture: ComponentFixture<DuenoComponent>;
  const raiz = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const cuantas = (selector: string): number => raiz().querySelectorAll(selector).length;
  const placa = (i: number): string =>
    (raiz().querySelectorAll('.base__placa')[i]?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const boton = (): HTMLButtonElement => raiz().querySelector<HTMLButtonElement>('.base__viajar')!;
  const abrir = async (partida: Partida, concepto = 0, vistas = 0): Promise<void> => {
    fixture = TestBed.createComponent(DuenoComponent);
    fixture.componentInstance.partida.set(partida);
    fixture.componentInstance.concepto.set(concepto);
    fixture.componentInstance.vistas.set(vistas);
    await fixture.whenStable();
  };

  describe('without movement', () => {
    beforeEach(() => {
      const real = window.matchMedia.bind(window);
      vi.spyOn(window, 'matchMedia').mockImplementation((q) =>
        q.includes('prefers-reduced-motion')
          ? {
              ...real(q),
              matches: true,
              addEventListener: () => undefined,
              removeEventListener: () => undefined,
            }
          : real(q),
      );
    });
    afterEach(() => vi.restoreAllMocks());

    it('a chapter solved raises the whole building, and the treasury holds what it paid', async () => {
      await abrir(TESORERIA_ENTERA);
      expect(cuantas('.obra__parte--falta')).toBe(0);
      expect(placa(0)).toContain('monedas = signal(21)');
      expect(boton().textContent).toContain('3');
      expect(boton().textContent).not.toContain('fiado');
    });

    it('what was skipped stays dotted, and says how many parts there are', async () => {
      await abrir(conPaginas(0, [0, 3]));
      expect(cuantas('.base__tesoreria > .obra__parte--falta')).toBe(5);
      expect(placa(0)).toContain('2 de 7');
    });

    it('with nothing solved the trip is on credit, and the button still leaves', async () => {
      await abrir(PARTIDA_VACIA);
      expect(boton().textContent).toContain('Viajar fiado');
      boton().click();
      await fixture.whenStable();
      expect(fixture.componentInstance.viajes()).toBe(1);
    });

    it('the market reads the treasury: the same coins say whether the trip is covered', async () => {
      const debe = conViajePagado(PARTIDA_VACIA, 2);
      await abrir(conPaginas(1, [0, 1], debe), 1);
      expect(placa(0)).toContain('monedas = signal(-1)');
      expect(placa(1)).toContain('false');
      await abrir(conPaginas(1, [0, 1, 2], conViajePagado(TESORERIA_ENTERA, 2)), 1);
      expect(placa(0)).toContain('monedas = signal(27)');
      expect(placa(1)).toContain('true');
    });

    it('each building that reads the treasury has its thread', async () => {
      const partida = conPaginas(2, [0, 1, 2], conPaginas(1, [0, 1, 2], TESORERIA_ENTERA));
      await abrir(partida, 2);
      expect(cuantas('.base__placa')).toBe(3);
      expect(placa(2)).toContain('destellar(monedas())');
      expect(cuantas('.base__hilo')).toBe(2);
    });

    it('a debt is told as a debt', async () => {
      await abrir(conViajePagado(PARTIDA_VACIA, 2), 1);
      expect(placa(0)).toContain('Debes 3');
    });

    it('there is nothing to fly: the drawing and its button are all there is', async () => {
      await abrir(TESORERIA_ENTERA);
      await new Promise((listo) => setTimeout(listo, 1200));
      expect(cuantas('.vuelo')).toBe(0);
      expect(cuantas('.base__mundo')).toBe(1);
      boton().click();
      expect(fixture.componentInstance.salida()).toBe('boton');
    });

    it('they go build and come back: what was spent is gone from the treasury', async () => {
      await abrir(TESORERIA_ENTERA, 1);
      raiz().querySelector<HTMLButtonElement>('.base__construir')!.click();
      await vi.waitFor(() => expect(cuantas('.construir')).toBe(1), 4000);
      await vi.waitFor(() => expect(cuantas('.base__mundo')).toBe(0));
      expect(raiz().querySelector('.base')?.hasAttribute('inert')).toBe(true);
      const { partida } = fixture.componentInstance;
      const casas = [{ c: 220, ancho: 110, pisos: 2, estilo: 'gema' as const }];
      partida.update((p) => ({ ...p, construido: { ...p.construido, casas } }));
      await fixture.whenStable();
      raiz().querySelector<HTMLButtonElement>('.construir__listo')!.click();
      await fixture.whenStable();
      expect(cuantas('.construir')).toBe(0);
      expect(raiz().querySelector('.base')?.hasAttribute('inert')).toBe(false);
      expect(placa(0)).toContain('monedas = signal(18)');
      expect(cuantas('app-lo-construido canvas')).toBeGreaterThan(0);
      expect(document.activeElement?.className).toBe('base__construir');
    });

    it('a trip already paid is not charged again', async () => {
      await abrir(conViajePagado(TESORERIA_ENTERA, 2));
      expect(raiz().querySelector('.base__precio')).toBeNull();
    });
  });

  it('leaving before the building is up shows it finished and leaves once', async () => {
    await abrir(TESORERIA_ENTERA);
    expect(placa(0)).toContain('0 de 7');
    boton().click();
    boton().click();
    await fixture.whenStable();
    expect(cuantas('.obra__parte--por-llegar')).toBe(0);
    expect(placa(0)).toContain('monedas = signal(18)');
    await vi.waitFor(() => expect(fixture.componentInstance.viajes()).toBe(1), 4000);
    expect(fixture.componentInstance.salida()).toBe('boton');
  });

  describe('flown', () => {
    const tecla = (tipo: 'keydown' | 'keyup', code: string): boolean =>
      document.dispatchEvent(new KeyboardEvent(tipo, { code, key: code, bubbles: true }));
    /** The first arrow does not wait for the building: it finishes it, and the ship is theirs. */
    const tomarElMando = async (): Promise<void> => {
      await abrir(TESORERIA_ENTERA);
      tecla('keydown', 'ArrowUp');
      await fixture.whenStable();
      expect(cuantas('.obra__parte--por-llegar')).toBe(0);
      await vi.waitFor(() => expect(cuantas('.vuelo')).toBe(1), 4000);
      await vi.waitFor(() => expect(cuantas('.base__mundo')).toBe(0), 4000);
      expect(placa(0)).toContain('monedas = signal(21)');
    };

    it('the edge of the sky takes the fare once, and skipping the rest is having flown', async () => {
      await tomarElMando();
      tecla('keydown', 'Escape');
      expect(cuantas('[data-momento="cierra"]')).toBe(0);
      tecla('keydown', 'ArrowUp');
      await vi.waitFor(() => expect(cuantas('.base__barra--se-va')).toBe(2), 8000);
      tecla('keyup', 'ArrowUp');
      expect(placa(0)).toContain('monedas = signal(18)');
      expect(fixture.componentInstance.viajes()).toBe(0);
      tecla('keydown', 'Escape');
      tecla('keydown', 'Escape');
      await vi.waitFor(() => expect(fixture.componentInstance.viajes()).toBe(1), 4000);
      expect(fixture.componentInstance.salida()).toBe('volando');
      expect(placa(0)).toContain('monedas = signal(18)');
    }, 20000);

    it('the scales of the way are not over the base while nobody flies', async () => {
      // A size that changes later repaints everything, and would hide that nobody else did.
      const Real = window.ResizeObserver;
      vi.stubGlobal(
        'ResizeObserver',
        class extends Real {
          constructor(avisar: ResizeObserverCallback) {
            let medido = false;
            super((...que) => {
              if (!medido) avisar(...que);
              medido = true;
            });
          }
        },
      );
      onTestFinished(() => void vi.unstubAllGlobals());
      const partida = conPaginas(2, [0, 1, 2], conPaginas(1, [0, 1, 2], TESORERIA_ENTERA));
      await abrir(partida, 2);
      await vi.waitFor(() => expect(cuantas('.vuelo')).toBe(1), 8000);
      await vi.waitFor(() => expect(cuantas('.base__mundo')).toBe(0), 4000);
      const islas = [...raiz().querySelectorAll('.vuelo__isla')];
      expect(islas.length).toBe(3);
      for (const e of islas) expect(e.checkVisibility()).toBe(false);
    }, 20000);

    describe('another tab in the middle of the way out does not leave them in the dark', () => {
      const pestana = (estado: DocumentVisibilityState): void => {
        vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(estado);
        document.dispatchEvent(new Event('visibilitychange'));
      };
      const irYVolver = async (): Promise<void> => {
        pestana('hidden');
        await new Promise((listo) => setTimeout(listo, 60));
        pestana('visible');
      };
      afterEach(() => vi.restoreAllMocks());

      it('flown', async () => {
        await tomarElMando();
        tecla('keydown', 'ArrowUp');
        await vi.waitFor(() => expect(cuantas('.base__barra--se-va')).toBe(2), 8000);
        tecla('keyup', 'ArrowUp');
        tecla('keydown', 'Escape');
        await irYVolver();
        await vi.waitFor(() => expect(fixture.componentInstance.viajes()).toBe(1), 4000);
      }, 20000);

      it('with the button', async () => {
        await tomarElMando();
        boton().click();
        await irYVolver();
        await vi.waitFor(() => expect(fixture.componentInstance.viajes()).toBe(1), 4000);
      }, 20000);
    });

    it('the button still leaves for the cinematic, and pays once too', async () => {
      await tomarElMando();
      boton().click();
      boton().click();
      await fixture.whenStable();
      expect(placa(0)).toContain('monedas = signal(18)');
      await vi.waitFor(() => expect(fixture.componentInstance.viajes()).toBe(1), 4000);
      expect(fixture.componentInstance.salida()).toBe('boton');
      expect(cuantas('.base__barra--se-va')).toBe(0);
    }, 20000);
  });
});

describe('the ground of the base', () => {
  it('every building has a part per challenge of its chapter', () => {
    for (const o of OBRAS)
      expect(o.partes, o.id).toBe(signalsRoutesTree[o.concepto].subLevels?.length);
  });

  it('the buildings in sight fit the window, on a desktop and on a phone', () => {
    for (const visor of [
      { ancho: 1663, alto: 753 },
      { ancho: 3396, alto: 1223 },
      { ancho: 390, alto: 731 },
    ])
      OBRAS.forEach((_, i) => {
        const { vista, giro } = armarEscena(visor, i + 1);
        for (const { id } of OBRAS.slice(0, i + 1)) {
          const { x } = enElSuelo(ANGULOS[id], giro);
          expect(Math.abs(x) + 116, id).toBeLessThan(vista.ancho / 2);
        }
      });
  });
});
