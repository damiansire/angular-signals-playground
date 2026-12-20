import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { MascotaVivaComponent } from './mascota-viva.component';

describe('MascotaVivaComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MascotaVivaComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  function montar() {
    const fixture = TestBed.createComponent(MascotaVivaComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('es un dibujo en línea con sus partes separadas: cada una se mueve por su cuenta', () => {
    const raiz: HTMLElement = montar().nativeElement;
    expect(raiz.querySelectorAll('svg g').length).toBeGreaterThanOrEqual(10);
  });

  it('dos mascotas no comparten degradados: los ids se repetirían en el documento', () => {
    const ids = (raiz: HTMLElement) => [...raiz.querySelectorAll('svg [id]')].map((el) => el.id);
    const a = ids(montar().nativeElement);
    const b = ids(montar().nativeElement);
    expect(a.length).toBeGreaterThan(0);
    expect(a.filter((id) => b.includes(id))).toEqual([]);
  });

  it('neutral es la sonrisa chica, parada o sentada, con o sin vida propia: la pose no cambia la cara', () => {
    const fixture = montar();
    const raiz: HTMLElement = fixture.nativeElement;
    const se = (parte: string): string => getComputedStyle(raiz.querySelector(parte)!).display;
    const cara = (): string[] => [se('.mv__boca-neutral'), se('.mv__sonrisa'), se('.mv__rubor')];
    const parada = cara();
    fixture.componentInstance.sentarse(true);
    fixture.componentRef.setInput('vidaPropia', true);
    fixture.detectChanges();
    expect(raiz.classList).toContain('mv--pensativa');
    expect(cara()).toEqual(parada);
    expect(parada[0]).not.toBe('none');
    expect(parada[1]).toBe('none');
  });

  it('la escena le pone cara por encima de la de la línea, y un rato por encima de las dos', () => {
    vi.useFakeTimers();
    try {
      const fixture = montar();
      const raiz: HTMLElement = fixture.nativeElement;
      const mascota = fixture.componentInstance;
      fixture.componentRef.setInput('expresion', 'guia');
      fixture.detectChanges();
      expect(raiz.dataset['expresion']).toBe('guia');
      mascota.expresar('silencio');
      fixture.detectChanges();
      expect(raiz.dataset['expresion']).toBe('silencio');
      mascota.expresarUnRato('nostalgia', 500);
      fixture.detectChanges();
      expect(raiz.dataset['expresion']).toBe('nostalgia');
      vi.advanceTimersByTime(600);
      fixture.detectChanges();
      expect(raiz.dataset['expresion']).toBe('silencio');
      mascota.expresar(null);
      fixture.detectChanges();
      expect(raiz.dataset['expresion']).toBe('guia');
    } finally {
      vi.useRealTimers();
    }
  });

  it('guía abre la sonrisa y tapa la chica', () => {
    const fixture = montar();
    fixture.componentInstance.expresar('guia');
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    const se = (parte: string): string => getComputedStyle(raiz.querySelector(parte)!).display;
    expect(se('.mv__sonrisa')).not.toBe('none');
    expect(se('.mv__boca-neutral')).toBe('none');
  });

  it('la lamparita se queda donde la escena dice, aunque cambie de cara; si no, la decide la cara', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    const fixture = montar();
    const raiz: HTMLElement = fixture.nativeElement;
    const mascota = fixture.componentInstance;
    const abraza = (): boolean => raiz.classList.contains('mv--abraza');
    mascota.expresar('silencio');
    expect(abraza()).toBe(true);
    mascota.expresar('neutral');
    expect(abraza()).toBe(false);
    mascota.guardarLaIdea('pecho');
    for (const cara of ['neutral', 'guia', 'nostalgia', 'silencio'] as const) {
      mascota.expresar(cara);
      expect(abraza(), cara).toBe(true);
    }
    mascota.guardarLaIdea('arriba');
    expect(abraza()).toBe(false);
    vi.restoreAllMocks();
  });

  it('con la lamparita a la derecha, la de la izquierda no se ve y la otra es el mismo dibujo', () => {
    const fixture = montar();
    const raiz: HTMLElement = fixture.nativeElement;
    expect(raiz.querySelector('use[href$="lampara"]')).toBeNull();
    fixture.componentRef.setInput('lamparitaALaDerecha', true);
    fixture.detectChanges();
    const copia = raiz.querySelector('use[href$="lampara"]')!;
    expect(raiz.querySelector(copia.getAttribute('href')!)).not.toBeNull();
    expect(getComputedStyle(raiz.querySelector('.mv__lamparita')!).display).toBe('none');
  });

  it('saludar y saltar se pueden pedir apenas montada', () => {
    const mascota = montar().componentInstance;
    expect(() => {
      mascota.saludar();
      mascota.saltar(1);
    }).not.toThrow();
  });
});
