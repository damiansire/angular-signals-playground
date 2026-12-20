import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';

import { GUIA_DE_LA_PAGINA } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { WritableSignalsComponent } from './writable-signals.component';

describe('WritableSignalsComponent', () => {
  let component: WritableSignalsComponent;
  let fixture: ComponentFixture<WritableSignalsComponent>;
  const guia = signal<string | null>(null);
  const host = () => fixture.nativeElement as HTMLElement;
  const monedas = (id: string) => component.billeteras.find((b) => b.id === id)!.monedas();

  beforeEach(async () => {
    guia.set(null);
    await TestBed.configureTestingModule({
      imports: [WritableSignalsComponent],
      providers: [provideZonelessChangeDetection(), { provide: GUIA_DE_LA_PAGINA, useValue: guia }],
    }).compileComponents();

    fixture = TestBed.createComponent(WritableSignalsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  function escribir(valor: string) {
    const input = host().querySelector('#signalSetInput') as HTMLInputElement;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  it('every wallet starts empty', () => {
    expect(component.nodos().map((n) => n.valor)).toEqual(['0', '0', '0']);
  });

  it('set gives a wallet exactly the number written, replacing what it had', () => {
    escribir('42');
    component.setValue('naveA');
    escribir('10');
    component.setValue('naveA');
    expect(monedas('naveA')).toBe(10);
    expect(monedas('capitan')).toBe(0);
  });

  it('rejects what is not a number and says so on screen', async () => {
    escribir('abc');
    component.setValue('capitan');
    await fixture.whenStable();
    expect(monedas('capitan')).toBe(0);
    expect(component.rejected()).toBe(true);
    expect(host().textContent).toContain('Escribe un número');
  });

  it('rejects the empty field instead of writing NaN, and typing again clears the notice', () => {
    escribir('');
    component.setValue('capitan');
    expect(component.rejected()).toBe(true);
    escribir('3');
    expect(component.rejected()).toBe(false);
  });

  it('the hand writes the starting 10, then sets each wallet, then lets go', async () => {
    expect(guia()).toBe('#signalSetInput');
    host().querySelector<HTMLElement>(guia()!)!.click();
    await fixture.whenStable();
    expect(component.draft()).toBe(10);
    for (const id of ['capitan', 'naveA', 'naveB']) {
      expect(guia()).toBe(`[data-guia="set-${id}"]`);
      host().querySelector<HTMLElement>(guia()!)!.click();
      await fixture.whenStable();
    }
    expect(guia()).toBeNull();
    expect(component.nodos().map((n) => n.valor)).toEqual(['10', '10', '10']);
  });
});
