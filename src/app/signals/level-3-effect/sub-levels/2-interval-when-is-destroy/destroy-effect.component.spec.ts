import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';

import { DestroyEffectComponent } from './destroy-effect.component';
import { DestroyBoxComponent } from './destroy-box/destroy-box.component';

describe('DestroyEffectComponent', () => {
  let component: DestroyEffectComponent;
  let fixture: ComponentFixture<DestroyEffectComponent>;

  const hijo = (): DestroyBoxComponent =>
    fixture.debugElement.query(By.directive(DestroyBoxComponent)).componentInstance;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DestroyEffectComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(DestroyEffectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // Destruir el padre apaga lo que el hijo haya dejado latiendo: ningún test deja timers vivos.
  afterEach(() => fixture.destroy());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('setAutoRefresh actualiza el signal autoRefresh', () => {
    component.setAutoRefresh(true);
    expect(component.autoRefresh()).toBe(true);
  });

  it('destroy oculta al hijo pero su intervalo sigue latiendo (leak intencional)', () => {
    vi.useFakeTimers();
    try {
      hijo().toggleAutoRefresh();
      fixture.detectChanges(); // corre el effect del hijo -> programa el intervalo
      vi.advanceTimersByTime(1000);
      expect(component.relojes.latidos()).toBe(1);

      component.destroy();
      fixture.detectChanges();
      expect(component.showComponent()).toBe(false);
      expect(fixture.debugElement.query(By.directive(DestroyBoxComponent))).toBeNull();

      // el hijo ya no existe y su intervalo sigue: los latidos siguen subiendo
      vi.advanceTimersByTime(2000);
      expect(component.relojes.latidos()).toBe(3);
    } finally {
      vi.useRealTimers();
    }
  });

  it('al salir de la pantalla el padre apaga el intervalo que el hijo filtró', () => {
    vi.useFakeTimers();
    try {
      hijo().toggleAutoRefresh();
      fixture.detectChanges();
      component.destroy();
      fixture.detectChanges();
      vi.advanceTimersByTime(1000);
      const alIrse = component.relojes.latidos();
      expect(alIrse).toBe(1);

      fixture.destroy();
      vi.advanceTimersByTime(5000);
      expect(component.relojes.latidos()).toBe(alIrse);
    } finally {
      vi.useRealTimers();
    }
  });

  it('lines resalta el comentario del leak (la rama else no corre al destruir)', () => {
    const leakLine = component
      .lines()
      .find((l) => typeof l.line === 'string' && l.line.includes('leak'));
    expect(leakLine?.active).toBe(true);
  });
});
