import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TripulacionComponent } from './tripulacion.component';

const espera = (ms: number): Promise<void> => new Promise((listo) => setTimeout(listo, ms));

describe('TripulacionComponent', () => {
  let hoja: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    hoja = document.body.appendChild(document.createElement('div'));
    hoja.style.cssText = 'width: 600px; height: 300px; overflow: auto;';
  });
  afterEach(() => hoja.remove());

  function montar() {
    const fixture = TestBed.createComponent(TripulacionComponent);
    fixture.componentRef.setInput('capitulo', 1);
    const cielo: HTMLElement = fixture.nativeElement;
    hoja.append(cielo, document.createElement('div'));
    (hoja.lastElementChild as HTMLElement).style.height = '2000px';
    fixture.detectChanges();
    return { fixture, cielo };
  }

  /** How many attributes the ships write in `ms`. */
  async function escrituras(cielo: HTMLElement, ms: number): Promise<number> {
    let cuantas = 0;
    const contar = new MutationObserver((r) => (cuantas += r.length));
    contar.observe(cielo, { attributes: true, subtree: true });
    await espera(ms);
    contar.disconnect();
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
});
