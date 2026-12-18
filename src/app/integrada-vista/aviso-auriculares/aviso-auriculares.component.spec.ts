import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { sonido } from '../../libs/sonido';
import { hasta } from '../testing/cuadros';
import { AvisoAuricularesComponent } from './aviso-auriculares.component';
import { CLAVE_EXPERIENCIA } from './aviso-auriculares';

describe('AvisoAuricularesComponent al retomar', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    // La pantalla de inicio, como la deja la vista: se desvanece con una transición al irse.
    pantalla = document.body.appendChild(document.createElement('div'));
    pantalla.style.transition = 'opacity 120ms';
  });

  afterEach(() => {
    pantalla.remove();
  });

  async function retomar(tocar = (host: HTMLElement) => host.click()): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    fixture.componentInstance.retomar.subscribe(() => {
      pantalla.classList.add('gone');
      pantalla.style.opacity = '0';
    });
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    tocar(host);
    await fixture.whenStable();
    return host;
  }

  it('tocar en cualquier lado toma los auriculares: prende el sonido y lo desbloquea', async () => {
    vi.spyOn(sonido(), 'activo').mockReturnValue(false);
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar();

    expect(vi.mocked(alternar).mock.calls).toEqual([[true]]);
    expect(desbloquear).toHaveBeenCalledOnce();
  });

  it('los auriculares son el botón: hacen lo mismo que tocar en cualquier lado', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar((host) => host.querySelector<HTMLButtonElement>('.aa__tomar')?.click());

    expect(vi.mocked(alternar).mock.calls).toEqual([[true]]);
    expect(desbloquear).toHaveBeenCalledOnce();
  });

  it('"Continuar sin sonido" sigue callado: ni lo prende ni lo desbloquea', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(false);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar((host) => host.querySelector<HTMLButtonElement>('.aa__sin-sonido')?.click());

    expect(vi.mocked(alternar).mock.calls).toEqual([[false]]);
    expect(desbloquear).not.toHaveBeenCalled();
  });

  it('"Continuar sin sonido" la deja con su cara de guía, no de susto', async () => {
    vi.spyOn(sonido(), 'alternar').mockReturnValue(false);

    const host = await retomar((h) =>
      h.querySelector<HTMLButtonElement>('.aa__sin-sonido')?.click(),
    );

    expect(host.querySelector<HTMLElement>('.aa__angie')?.dataset['expresion']).toBe('guia');
  });

  it('al cargar, el foco va a los auriculares, sin anillo hasta que se use el teclado', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    const host = fixture.nativeElement as HTMLElement;
    expect(document.activeElement).toBe(host.querySelector('.aa__tomar'));
    expect(host.classList.contains('aa--sin-anillo')).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    expect(host.classList.contains('aa--sin-anillo')).toBe(false);
  });

  it('Angie dice por qué y presta sus auriculares: el globo nombra el diálogo', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const dicho = host.querySelector(`#${host.getAttribute('aria-labelledby')}`);
    expect(dicho?.textContent).toContain('Esto se escucha.');
    expect(dicho?.textContent).toContain('¿Te presto mis auriculares?');
  });

  it('sigue a la vista mientras la pantalla se desvanece y se oculta cuando terminó', async () => {
    const host = await retomar();
    expect(host.hasAttribute('hidden'), 'con el fundido andando').toBe(false);
    await hasta(() => host.hasAttribute('hidden'));
    expect(host.hasAttribute('hidden'), 'con el fundido terminado').toBe(true);
  });
});

describe('AvisoAuricularesComponent sin la pregunta de experiencia', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem(CLAVE_EXPERIENCIA);
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    pantalla = document.body.appendChild(document.createElement('div'));
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
  });

  afterEach(() => {
    pantalla.remove();
  });

  it('nunca contestada, no pregunta: tomar los auriculares sigue directo', async () => {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    let siguio = false;
    fixture.componentInstance.retomar.subscribe(() => (siguio = true));
    fixture.detectChanges();
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.aa__opcion')).toBeNull();
    host.click();
    expect(siguio).toBe(true);
    expect(localStorage.getItem(CLAVE_EXPERIENCIA)).toBeNull();
  });
});
