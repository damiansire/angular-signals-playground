import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LugarDeLaTripulacionComponent } from './lugar-de-la-tripulacion.component';
import { TripulacionComponent } from './tripulacion.component';

const espera = (ms: number): Promise<void> => new Promise((listo) => setTimeout(listo, ms));

/** What the place holds for a frame: the crew mounted and not drawn yet, 150 px high. */
@Component({
  imports: [LugarDeLaTripulacionComponent],
  template: `<app-lugar-de-la-tripulacion>
    <div style="height: 150px"></div>
  </app-lugar-de-la-tripulacion>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SinDibujarComponent {}

describe('TripulacionComponent', () => {
  let hoja: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    hoja = document.body.appendChild(document.createElement('div'));
    hoja.style.cssText = 'width: 600px; height: 300px; overflow: auto;';
  });
  afterEach(() => hoja.remove());

  function montar(antes?: (tripulacion: TripulacionComponent) => void) {
    const fixture = TestBed.createComponent(TripulacionComponent);
    fixture.componentRef.setInput('capitulo', 1);
    const cielo: HTMLElement = fixture.nativeElement;
    const pagina = document.createElement('div');
    pagina.style.height = '2000px';
    hoja.append(cielo, pagina);
    antes?.(fixture.componentInstance);
    fixture.detectChanges();
    return { fixture, cielo };
  }

  /** The ships as drawn, back to front: Nave A, Nave B and the captain. */
  const naves = (cielo: HTMLElement): SVGGElement[] =>
    [...cielo.querySelectorAll<SVGGElement>('svg > g')].slice(-3);

  /** How many attributes the ships write in `ms`. */
  async function escrituras(cielo: HTMLElement, ms: number): Promise<number> {
    let cuantas = 0;
    const contador = new MutationObserver((r) => (cuantas += r.length));
    contador.observe(cielo, { attributes: true, subtree: true });
    await espera(ms);
    contador.disconnect();
    return cuantas;
  }

  it('scrolled out of view the ships write nothing, and they breathe again on coming back', async () => {
    const { fixture, cielo } = montar();
    await espera(200);
    expect(await escrituras(cielo, 300), 'in view').toBeGreaterThan(0);

    hoja.scrollTop = 1500;
    await espera(200);
    expect(await escrituras(cielo, 500), 'out of view').toBe(0);

    hoja.scrollTop = 0;
    await espera(200);
    expect(await escrituras(cielo, 300), 'back in view').toBeGreaterThan(0);
    fixture.destroy();
  });

  it('what it is asked before the ships are drawn, they do once they are', async () => {
    const { fixture, cielo } = montar((tripulacion) => {
      tripulacion.llegar();
      tripulacion.hablar('naveB');
    });
    const [, naveB] = naves(cielo);
    const vuelo = naveB.firstElementChild as SVGGElement;
    const antenas = naves(cielo).map((n) => n.querySelector<SVGGElement>('g[opacity="0"]')!);

    const lejos = vuelo.getBoundingClientRect().left;
    await espera(350);
    expect(antenas.map((a) => Number(getComputedStyle(a).opacity) > 0.1)).toEqual([
      false,
      true,
      false,
    ]);
    await espera(900);
    expect(vuelo.getBoundingClientRect().left - lejos, 'flew in from the left').toBeGreaterThan(
      100,
    );
    fixture.destroy();
  });

  it('its place has the height of the drawing at every width, also before it is drawn', () => {
    for (const ancho of [340, 399, 400, 700, 999, 1000, 1400]) {
      hoja.style.width = `${ancho}px`;
      // No scrollbar: it would take width from one and not from the other.
      hoja.style.overflow = 'hidden';
      const { fixture, cielo } = montar();
      const dibujada = cielo.getBoundingClientRect().height;
      fixture.destroy();

      const lugar = TestBed.createComponent(SinDibujarComponent);
      hoja.replaceChildren(lugar.nativeElement);
      lugar.detectChanges();
      const reservado = lugar.nativeElement.getBoundingClientRect().height;
      lugar.destroy();

      expect(reservado, `${ancho} px`).toBeGreaterThan(0);
      expect(reservado, `${ancho} px`).toBeCloseTo(dibujada, 0);
    }
  });
});
