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
});
