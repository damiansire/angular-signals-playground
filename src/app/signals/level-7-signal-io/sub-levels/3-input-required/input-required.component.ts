import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { BadgeComponent } from './badge/badge.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { INPUT_REQUIRED_SYSTEM } from '../../io-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-input-required',
  templateUrl: './input-required.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, BadgeComponent],
})
export class InputRequiredComponent {
  protected readonly textos = {
    inputRequiredObligaAPasar: $localize`input.required() obliga a pasar el valor (error en build con strictTemplates si falta, y NG0950 en runtime si se lee antes de setearse); transform convierte el atributo (string) al tipo correcto.`,
    sumaAlContador: $localize`Suma al contador y alterna el resaltado.`,
    countLlegaComoNumero: $localize`count llega como número (numberAttribute) y highlight como booleano (booleanAttribute).`,
    mensajes: $localize`Mensajes`,
    resaltar: $localize`Resaltar`,
    siOmitesLabel: partes(
      $localize`Si omites ${HUECO}:label:, el proyecto no compila: eso es ${HUECO}:inputRequired:.`,
    ),
  };

  readonly closingSystem = INPUT_REQUIRED_SYSTEM;
  readonly count = signal(3);
  readonly highlight = signal(false);

  more() {
    this.count.update((value) => value + 1);
  }

  toggle() {
    this.highlight.update((value) => !value);
  }

  readonly lines: CodeLine[] = [
    { line: $localize`// En el hijo:`, active: false },
    { line: 'label = input.required<string>();', active: true },
    { line: 'count = input(0, { transform: numberAttribute });', active: true },
    { line: 'highlight = input(false, { transform: booleanAttribute });', active: true },
    { line: '', active: false },
    { line: $localize`// En el padre:`, active: false },
    { line: $localize`<app-badge label="Mensajes" [count]="count()"`, active: false },
    { line: '           [highlight]="highlight()" />', active: false },
  ];
}
