import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, signal } from '@angular/core';

import { GUIA_DE_LA_PAGINA } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { VariablesComponent } from './variables.component';

describe('VariablesComponent', () => {
  let component: VariablesComponent;
  let fixture: ComponentFixture<VariablesComponent>;
  const guia = signal<string | null>(null);
  const host = () => fixture.nativeElement as HTMLElement;
  const objetivo = () => host().querySelector<HTMLElement>(guia()!);

  beforeEach(async () => {
    guia.set(null);
    await TestBed.configureTestingModule({
      imports: [VariablesComponent],
      providers: [provideZonelessChangeDetection(), { provide: GUIA_DE_LA_PAGINA, useValue: guia }],
    }).compileComponents();

    fixture = TestBed.createComponent(VariablesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('the slate keeps the society’s things, each with its name', () => {
    expect(component.loQueSeGuarda.map((c) => `${c.nombre}:${c.tipo}`)).toEqual([
      'monedas:Number',
      'nave:String',
      'vuela:Boolean',
      'ficha:Object',
      'carga:Array',
    ]);
  });

  it('choosing a type writes its name and first value in the three declarations', () => {
    component.elegirTipo(component.loQueSeGuarda[1]);
    expect(component.lines().map((l) => l.line)).toEqual([
      'var nave = "Remache"',
      'const nave = "Remache"',
      'let nave = "Remache"',
    ]);
  });

  it('const is the one locked: the name does not change', () => {
    expect(component.cajas().map((c) => c.cerrado)).toEqual([false, true, false]);
  });

  it('the hand asks for a type, then a value, then lets go', async () => {
    expect(objetivo()?.textContent).toContain('nave · String');
    objetivo()!.click();
    await fixture.whenStable();
    expect(guia()).toContain('valor');
    objetivo()!.click();
    await fixture.whenStable();
    expect(guia()).toBeNull();
  });
});
