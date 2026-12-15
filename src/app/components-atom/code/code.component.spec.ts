import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';

import { CodeComponent } from './code.component';
import { CodeLine } from '../component-atom.interface';

describe('CodeComponent', () => {
  let component: CodeComponent;
  let fixture: ComponentFixture<CodeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CodeComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CodeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('snippet de solo lectura', () => {
    it('muestra un renglón por cada línea', () => {
      fixture.componentRef.setInput('lines', [
        { line: 'const x = 1;' },
        { line: 'const y = 2;' },
      ] satisfies CodeLine[]);
      fixture.detectChanges();

      const rows = fixture.nativeElement.querySelectorAll('.font-mono');
      expect(rows.length).toBe(2);
      expect(rows[0].textContent?.trim()).toBe('const x = 1;');
      expect(rows[1].textContent?.trim()).toBe('const y = 2;');
    });

    it('pasa la sangría propia de cada renglón para que la continuación arranque desde ahí', () => {
      expect(component.sangria({ line: '    return x;' })).toBe(4);
      expect(component.sangria({ line: 'const y = 2;' })).toBe(0);

      fixture.componentRef.setInput('lines', [
        { line: '  seconds = toSignal(interval(1000));' },
      ] satisfies CodeLine[]);
      fixture.detectChanges();
      const row: HTMLElement = fixture.nativeElement.querySelector('.font-mono');
      expect(row.style.getPropertyValue('--sangria')).toBe('2');
    });

    it('muestra la sangría con espacios duros: al envolver no deja un renglón vacío', () => {
      expect(component.renglon({ line: '  (countChange)="on($event)" />' })).toBe(
        '\u00a0\u00a0(countChange)="on($event)" />',
      );
      expect(component.renglon({ line: 'sin sangría' })).toBe('sin sangría');
      expect(component.renglon({ line: '' })).toBe('');
    });

    it('el renglón arranca con su sangría, sin un espacio común delante, y ofrece cortes', () => {
      fixture.componentRef.setInput('lines', [
        { line: '  querySelector("#count").textContent = count' },
        { line: '' },
      ] satisfies CodeLine[]);
      fixture.detectChanges();
      const [sangrado, vacio]: HTMLElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('.font-mono'),
      );
      expect(sangrado.textContent!.startsWith('  querySelector(')).toBe(true);
      expect(sangrado.querySelectorAll('wbr').length).toBeGreaterThan(0);
      // Un renglón vacío conserva su alto: lleva un espacio, no queda sin texto.
      expect(vacio.textContent).toBe(' ');
    });

    it('lineClasses marca el renglón solo cuando está active', () => {
      expect(component.lineClasses({ line: 'x', active: true })).toContain('renglon--activo');
      expect(component.lineClasses({ line: 'x', active: false })).not.toContain('renglon--activo');
    });

    it('no expone role="button" ni tabindex: el snippet no es un control', () => {
      fixture.componentRef.setInput('lines', [
        { line: 'const x = 1;', active: true },
        { line: '', active: false },
      ] satisfies CodeLine[]);
      fixture.detectChanges();

      const rows: HTMLElement[] = Array.from(
        fixture.nativeElement.querySelectorAll('[class*="font-mono"]'),
      );
      const [interactiveRow, blankRow] = rows;

      expect(interactiveRow.getAttribute('role')).toBeNull();
      expect(interactiveRow.getAttribute('tabindex')).toBeNull();
      expect(blankRow.getAttribute('role')).toBeNull();
      expect(blankRow.getAttribute('tabindex')).toBeNull();
    });
  });
});
