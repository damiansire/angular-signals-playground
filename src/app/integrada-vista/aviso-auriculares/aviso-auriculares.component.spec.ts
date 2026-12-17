import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { sonido } from '../../libs/sonido';
import { hasta } from '../testing/cuadros';
import { AvisoAuricularesComponent } from './aviso-auriculares.component';
import { CLAVE_EXPERIENCIA } from './aviso-auriculares';

describe('AvisoAuricularesComponent al retomar', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    // Already answered: these tests are about going on, not about the question.
    localStorage.setItem(CLAVE_EXPERIENCIA, 'uso');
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
    localStorage.removeItem(CLAVE_EXPERIENCIA);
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

  it('tocar en cualquier lado se pone los auriculares: prende el sonido y lo desbloquea', async () => {
    vi.spyOn(sonido(), 'activo').mockReturnValue(false);
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar();

    expect(vi.mocked(alternar).mock.calls).toEqual([[true]]);
    expect(desbloquear).toHaveBeenCalledOnce();
  });

  it('"Sin sonido" sigue callado: ni lo prende ni lo desbloquea', async () => {
    const alternar = vi.spyOn(sonido(), 'alternar').mockReturnValue(false);
    const desbloquear = vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);

    await retomar((host) => host.querySelector<HTMLButtonElement>('.aa__sin-sonido')?.click());

    expect(vi.mocked(alternar).mock.calls).toEqual([[false]]);
    expect(desbloquear).not.toHaveBeenCalled();
  });

  it('quien había apagado el sonido encuentra el foco en "Sin sonido": Enter lo deja apagado', async () => {
    vi.spyOn(sonido(), 'activo').mockReturnValue(false);
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((r) => setTimeout(r));
    const host = fixture.nativeElement as HTMLElement;
    expect(document.activeElement).toBe(host.querySelector('.aa__sin-sonido'));
  });

  it('sigue a la vista mientras la pantalla se desvanece y se oculta cuando terminó', async () => {
    const host = await retomar();
    expect(host.hasAttribute('hidden'), 'con el fundido andando').toBe(false);
    await hasta(() => host.hasAttribute('hidden'));
    expect(host.hasAttribute('hidden'), 'con el fundido terminado').toBe(true);
  });
});

describe('AvisoAuricularesComponent con la pregunta de experiencia', () => {
  let pantalla: HTMLElement;

  beforeEach(() => {
    localStorage.removeItem(CLAVE_EXPERIENCIA);
    TestBed.configureTestingModule({
      imports: [AvisoAuricularesComponent],
      providers: [provideZonelessChangeDetection()],
    });
    pantalla = document.body.appendChild(document.createElement('div'));
    // Retomar: the touch only lets the page sound and goes on, so the test does not run the fall.
    vi.spyOn(sonido(), 'desbloquear').mockReturnValue(undefined);
    vi.spyOn(sonido(), 'alternar').mockReturnValue(true);
  });

  afterEach(() => {
    pantalla.remove();
    localStorage.removeItem(CLAVE_EXPERIENCIA);
  });

  async function abrir(): Promise<{ host: HTMLElement; siguio: () => boolean }> {
    const fixture = TestBed.createComponent(AvisoAuricularesComponent);
    pantalla.appendChild(fixture.nativeElement);
    fixture.componentRef.setInput('retoma', true);
    let siguio = false;
    fixture.componentInstance.retomar.subscribe(() => (siguio = true));
    fixture.detectChanges();
    await fixture.whenStable();
    return { host: fixture.nativeElement as HTMLElement, siguio: () => siguio };
  }

  /** The first touch takes the headphones; the question comes after it. */
  async function ponerseLosAuriculares(host: HTMLElement): Promise<void> {
    host.click();
    await hasta(() => host.querySelector('.aa__opcion') !== null);
  }

  it('la pregunta llega después de los auriculares, no antes', async () => {
    const { host, siguio } = await abrir();
    expect(host.querySelector('.aa__opcion')).toBeNull();
    await ponerseLosAuriculares(host);
    expect(host.querySelectorAll('.aa__opcion').length).toBe(4);
    expect(siguio()).toBe(false);
  });

  it('sin respuesta, tocar afuera de los niveles no sigue ni guarda nada', async () => {
    const { host, siguio } = await abrir();
    await ponerseLosAuriculares(host);
    host.click();
    expect(siguio()).toBe(false);
    expect(localStorage.getItem(CLAVE_EXPERIENCIA)).toBeNull();
  });

  it('elegir un nivel lo guarda y es el toque que sigue', async () => {
    const { host, siguio } = await abrir();
    await ponerseLosAuriculares(host);
    host.querySelector<HTMLButtonElement>('[data-experiencia="experto"]')?.click();
    expect(localStorage.getItem(CLAVE_EXPERIENCIA)).toBe('experto');
    expect(siguio()).toBe(true);
  });

  it('al preguntar, el foco va al grupo y no a un nivel: ninguno parece elegido de antemano', async () => {
    const { host } = await abrir();
    await ponerseLosAuriculares(host);
    await hasta(() => document.activeElement === host.querySelector('.aa__pregunta'));
    expect(document.activeElement).toBe(host.querySelector('.aa__pregunta'));
  });

  it('ya contestada, no pregunta: tocar en cualquier lado sigue', async () => {
    localStorage.setItem(CLAVE_EXPERIENCIA, 'nada');
    const { host, siguio } = await abrir();
    host.click();
    expect(host.querySelector('.aa__opcion')).toBeNull();
    expect(siguio()).toBe(true);
  });
});
