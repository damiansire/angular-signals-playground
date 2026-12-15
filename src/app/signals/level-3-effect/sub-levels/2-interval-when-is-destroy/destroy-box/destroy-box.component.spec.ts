import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DestroyRef, provideZonelessChangeDetection } from '@angular/core';

import { DestroyBoxComponent } from './destroy-box.component';
import { RelojesDelHijo } from '../../../relojes-del-hijo';

describe('DestroyBoxComponent', () => {
  let component: DestroyBoxComponent;
  let fixture: ComponentFixture<DestroyBoxComponent>;
  let relojes: RelojesDelHijo;
  // El padre de mentira: el test decide cuándo se va y apaga lo que el hijo dejó latiendo.
  let irsePadre: () => void;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DestroyBoxComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    const padre: Pick<DestroyRef, 'onDestroy'> = {
      onDestroy: (callback) => {
        irsePadre = callback;
        return () => undefined;
      },
    };
    relojes = new RelojesDelHijo(padre);
    fixture = TestBed.createComponent(DestroyBoxComponent);
    fixture.componentRef.setInput('relojes', relojes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => irsePadre());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('arranca con autoRefresh en false y el botón ofrece prender el intervalo', () => {
    expect(component.autoRefresh()).toBe(false);
    const toggleBtn = fixture.nativeElement.querySelectorAll('button')[1] as HTMLElement;
    expect(toggleBtn.textContent?.trim()).toBe('Prender intervalo');
  });

  it('refreshTime actualiza la hora mostrada', () => {
    const before = component.currentTime();
    const later = new Date(before.getTime() + 5000);
    vi.useFakeTimers();
    vi.setSystemTime(later);
    component.refreshTime();
    vi.useRealTimers();
    expect(component.currentTime().getTime()).toBe(later.getTime());
  });

  it('toggleAutoRefresh emite el nuevo estado y lo invierte', () => {
    let emitted: boolean | undefined;
    component.autoRefreshEvent.subscribe((v) => (emitted = v));

    component.toggleAutoRefresh();
    expect(emitted).toBe(true);
    expect(component.autoRefresh()).toBe(true);

    component.toggleAutoRefresh();
    expect(emitted).toBe(false);
    expect(component.autoRefresh()).toBe(false);
  });

  it('con el intervalo prendido late sobre los relojes del padre, y apagarlo lo frena', () => {
    vi.useFakeTimers();
    try {
      component.autoRefresh.set(true);
      fixture.detectChanges(); // corre el effect -> programa el intervalo

      vi.advanceTimersByTime(1000);
      expect(relojes.latidos()).toBe(1);

      component.autoRefresh.set(false);
      fixture.detectChanges();
      vi.advanceTimersByTime(1000);
      expect(relojes.latidos()).toBe(1);
    } finally {
      vi.useRealTimers();
    }
  });

  // El leak es la lección y se queda. Lo que no puede pasar es que el intervalo huérfano le hable
  // a un output del componente muerto: eso era el NG0953 que llenaba la consola cada segundo.
  it('destruido con el intervalo prendido, sigue latiendo (leak) sin emitir a un output muerto', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined);
    vi.useFakeTimers();
    try {
      component.autoRefresh.set(true);
      fixture.detectChanges();
      vi.advanceTimersByTime(1000);

      fixture.destroy();
      vi.advanceTimersByTime(2000);
      expect(relojes.latidos()).toBe(3);

      const ng0953 = vi
        .mocked(warn)
        .mock.calls.filter((args) => String(args[0]).includes('NG0953'));
      expect(ng0953).toEqual([]);

      // Y cuando el padre se va, lo filtrado se apaga con él.
      irsePadre();
      vi.advanceTimersByTime(3000);
      expect(relojes.latidos()).toBe(3);
    } finally {
      vi.useRealTimers();
    }
  });
});
