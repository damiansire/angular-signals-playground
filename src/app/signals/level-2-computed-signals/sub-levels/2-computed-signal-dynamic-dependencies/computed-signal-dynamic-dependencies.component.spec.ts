import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';

import { GUIA_DE_LA_PAGINA } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { ComputedSignalDynamicDependenciesComponent } from './computed-signal-dynamic-dependencies.component';

describe('ComputedSignalDynamicDependenciesComponent', () => {
  let component: ComputedSignalDynamicDependenciesComponent;
  let fixture: ComponentFixture<ComputedSignalDynamicDependenciesComponent>;
  const guia = signal<string | null>(null);
  const host = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    guia.set(null);
    await TestBed.configureTestingModule({
      imports: [ComputedSignalDynamicDependenciesComponent],
      providers: [provideZonelessChangeDetection(), { provide: GUIA_DE_LA_PAGINA, useValue: guia }],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputedSignalDynamicDependenciesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('by route A the price reads only toll A', () => {
    expect(component.envio()).toBe(2);
    expect(component.dependencies()).toEqual(['ruta', 'peajeA']);
  });

  it('changing the route changes which toll the price depends on', () => {
    component.cambiarRuta();
    expect(component.envio()).toBe(3);
    expect(component.dependencies()).toEqual(['ruta', 'peajeB']);
  });

  it('raising the toll of the other route does not run the price again', () => {
    component.subirPeaje('B');
    expect(component.envio()).toBe(2);
    expect(component.envioHistory().length).toBe(0);
    expect(component.peajesHistory().length).toBe(1);
  });

  it('raising the toll of the route taken does', () => {
    component.subirPeaje('A');
    expect(component.envio()).toBe(3);
    expect(component.envioHistory().length).toBe(1);
  });

  it('the hand asks to change the route, then to raise the other toll, then lets go', async () => {
    expect(guia()).toBe('[data-nodo="ruta"]');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(guia()).toBe('[data-nodo="peajeA"]');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(guia()).toBeNull();
    expect(component.envioHistory().length).toBe(1);
  });
});
