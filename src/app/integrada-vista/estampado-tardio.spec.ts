import { ChangeDetectionStrategy, Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { atributoDeEncapsulacion, vigilarEstampado } from './estampado-tardio';

@Component({
  template: `<div class="escena"></div>`,
  styles: `
    .hecho-a-mano {
      color: rgb(1, 2, 3);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ConEstilosComponent {}

describe('atributoDeEncapsulacion', () => {
  it("with the attribute of a real component, what is made by hand gets that component's CSS", () => {
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(ConEstilosComponent);
    const escena = fixture.nativeElement.querySelector('.escena') as HTMLElement;
    const aMano = (): HTMLElement => {
      const e = escena.appendChild(document.createElement('span'));
      e.className = 'hecho-a-mano';
      return e;
    };

    const enc = atributoDeEncapsulacion(escena);
    expect(enc, 'Angular renamed the attribute: look for the new one').not.toBeNull();
    const estampado = aMano();
    estampado.setAttribute(enc!, '');
    expect(getComputedStyle(estampado).color).toBe('rgb(1, 2, 3)');
    expect(getComputedStyle(aMano()).color, 'without it').not.toBe('rgb(1, 2, 3)');
  });

  it('what no template made has none', () => {
    expect(atributoDeEncapsulacion(document.createElement('div'))).toBeNull();
  });
});

/** Los registros del MutationObserver llegan en una microtarea. */
const despuesDeLosRegistros = (): Promise<void> => Promise.resolve();

describe('vigilarEstampado', () => {
  const ENC = '_ngcontent-ng-c123';
  let host: HTMLElement;

  beforeEach(() => {
    host = document.body.appendChild(document.createElement('div'));
  });
  afterEach(() => host.remove());

  it('estampa lo que aparece después del montaje, con todo su árbol', async () => {
    const soltar = vigilarEstampado(host, ENC);
    const fila = document.createElement('p');
    fila.innerHTML = '<span>Valor:</span> <b>3</b>';
    host.appendChild(document.createElement('section')).appendChild(fila);
    await despuesDeLosRegistros();

    const estampados = [fila, ...fila.querySelectorAll('*')].map((e) => e.hasAttribute(ENC));
    expect(estampados).toEqual([true, true, true]);
    soltar();
  });

  it('al soltarlo deja de estampar', async () => {
    vigilarEstampado(host, ENC)();
    const tarde = host.appendChild(document.createElement('p'));
    await despuesDeLosRegistros();

    expect(tarde.hasAttribute(ENC)).toBe(false);
  });
});
