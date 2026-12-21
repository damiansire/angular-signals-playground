import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';

import { GUIA_DE_LA_PAGINA } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { ComputedSignalsComponent } from './computed-signals.component';

describe('ComputedSignalsComponent', () => {
  let component: ComputedSignalsComponent;
  let fixture: ComponentFixture<ComputedSignalsComponent>;
  const guia = signal<string | null>(null);
  const host = () => fixture.nativeElement as HTMLElement;
  const valor = (id: string) => component.nodos().find((n) => n.id === id)?.valor;

  beforeEach(async () => {
    guia.set(null);
    await TestBed.configureTestingModule({
      imports: [ComputedSignalsComponent],
      providers: [provideZonelessChangeDetection(), { provide: GUIA_DE_LA_PAGINA, useValue: guia }],
    }).compileComponents();

    fixture = TestBed.createComponent(ComputedSignalsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('the fleet starts with three wallets of 10, and its total is their sum', () => {
    expect(component.flota()).toBe(30);
    expect(valor('flota')).toBe('30');
  });

  it('a coin in any wallet reaches the total by itself', () => {
    component.alTocar('naveB');
    component.alTocar('capitan');
    expect(valor('naveB')).toBe('11');
    expect(valor('flota')).toBe('32');
  });

  it('the total cannot be written by hand: touching it changes nothing', () => {
    component.alTocar('flota');
    expect(component.flota()).toBe(30);
  });

  it('the hand asks to change one wallet, then lets go', async () => {
    expect(guia()).toBe('[data-nodo="naveA"]');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(guia()).toBeNull();
    expect(component.flota()).toBe(31);
  });
});
