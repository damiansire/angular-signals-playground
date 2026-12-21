import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { CounterInputComponent } from './counter-input/counter-input.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { INPUT_OUTPUT_SYSTEM } from '../../io-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-input-output',
  templateUrl: './input-output.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CounterInputComponent],
})
export class InputOutputComponent {
  protected readonly textos = {
    inputYOutputReemplazan: $localize`input() y output() reemplazan a @Input()/@Output() con signals.`,
    tocaElContador: $localize`Toca el contador y cambia el paso del input.`,
    elHijoRecibeStep: $localize`El hijo recibe step por input y avisa al padre por output.`,
    paso: partes($localize`Paso (input): ${HUECO}:paso:`),
    ultimoValorEmitido: partes($localize`Último valor emitido (output): ${HUECO}:valor:`),
    vacio: $localize`(vacío)`,
    cambiarPasoDelInput: $localize`Cambiar paso del input`,
  };

  readonly closingSystem = INPUT_OUTPUT_SYSTEM;
  readonly step = signal(1);
  readonly lastEmitted = signal<number | null>(null);

  changeStep() {
    this.step.update((value) => (value >= 5 ? 1 : value + 2));
  }

  onCountChange(value: number) {
    this.lastEmitted.set(value);
  }

  readonly lines: CodeLine[] = [
    { line: $localize`// En el hijo:`, active: false },
    { line: $localize`label = input("Contador");`, active: false },
    { line: 'step = input(1);', active: true },
    { line: 'countChange = output<number>();', active: true },
    { line: '', active: false },
    { line: $localize`// En el padre (template):`, active: false },
    { line: '<app-counter-input', active: false },
    { line: '  [step]="step()"', active: true },
    { line: '  (countChange)="onCountChange($event)" />', active: true },
  ];
}
