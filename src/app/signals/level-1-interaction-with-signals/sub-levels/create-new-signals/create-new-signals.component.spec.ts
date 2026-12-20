import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { CreateNewSignalsComponent } from './create-new-signals.component';

describe('CreateNewSignalsComponent', () => {
  let component: CreateNewSignalsComponent;
  let fixture: ComponentFixture<CreateNewSignalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateNewSignalsComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateNewSignalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sin paréntesis lee la función; con paréntesis, el valor', () => {
    component.leerSinLlamar();
    expect(component.lectura()).toEqual({ expresion: 'monedas', resultado: 'function' });
    component.cobrar();
    component.leer();
    expect(component.lectura()).toEqual({ expresion: 'monedas()', resultado: '8' });
  });

  it('lines resalta la declaracion del signal', () => {
    const active = component.lines.filter((l) => l.active);
    expect(active.length).toBe(1);
    expect(active[0].line).toBe('monedas = signal(7);');
  });

  it('htmlLines resalta la lectura del getter monedas()', () => {
    const active = component.htmlLines.filter((l) => l.active);
    expect(active.length).toBe(1);
    expect((active[0].line as string).trim()).toBe('monedas()');
  });

  it('renderiza dos bloques de codigo (html + ts)', () => {
    const codeBlocks = fixture.nativeElement.querySelectorAll('app-code');
    expect(codeBlocks.length).toBe(2);
  });
});
