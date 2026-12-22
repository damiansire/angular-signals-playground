import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';

import { GUIA_DE_LA_PAGINA } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { ComputedSignalsLazilyEvaluatedMemoizedComponent } from './computed-signals-lazily-evaluated-memoized.component';

describe('ComputedSignalsLazilyEvaluatedMemoizedComponent', () => {
  let component: ComputedSignalsLazilyEvaluatedMemoizedComponent;
  let fixture: ComponentFixture<ComputedSignalsLazilyEvaluatedMemoizedComponent>;
  const guia = signal<string | null>(null);
  const host = () => fixture.nativeElement as HTMLElement;
  const tablero = () => component.nodos().find((n) => n.id === 'tablero')?.valor;

  beforeEach(async () => {
    guia.set(null);
    await TestBed.configureTestingModule({
      imports: [ComputedSignalsLazilyEvaluatedMemoizedComponent],
      providers: [provideZonelessChangeDetection(), { provide: GUIA_DE_LA_PAGINA, useValue: guia }],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputedSignalsLazilyEvaluatedMemoizedComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('lazy: loading cargo does not count it, looking at the board does', () => {
    component.cargar();
    component.cargar();
    expect(component.recuentos()).toBe(0);
    expect(tablero()).toBe('sin contar');
    component.mirar();
    expect(component.recuentos()).toBe(1);
    expect(tablero()).toBe('3');
  });

  it('memoized: looking again, or loading the same cargo, does not count again', () => {
    component.mirar();
    component.mirar();
    component.repetirCarga();
    component.mirar();
    expect(component.miradas()).toBe(3);
    expect(component.recuentos()).toBe(1);
  });

  it('the body of the computed lights up only on the look that made it run', () => {
    const encendidas = () => component.lines().filter((l) => l.active).length;
    expect(encendidas()).toBe(0);
    component.mirar();
    expect(encendidas()).toBe(1);
    component.mirar();
    expect(encendidas()).toBe(0);
    component.cargar();
    expect(encendidas()).toBe(0);
    component.mirar();
    expect(encendidas()).toBe(1);
  });

  it('the hand asks to load, then to look at the board, then lets go', async () => {
    expect(guia()).toBe('[data-guia="cargar"]');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(guia()).toBe('[data-guia="mirar"]');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(guia()).toBeNull();
    expect(component.recuentos()).toBe(1);
  });
});
