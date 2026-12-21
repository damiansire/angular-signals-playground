import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  computed,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { VIEW_CHILD_SYSTEM } from '../../queries-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-view-child',
  templateUrl: './view-child.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, FormField],
})
export class ViewChildComponent {
  protected readonly textos = {
    viewChildEntregaUnElemento: $localize`viewChild() entrega un elemento de la vista como signal.`,
    escribeYUsaEnfocar: $localize`Escribe y usa Enfocar / Limpiar.`,
    elComponenteOperaElInput: $localize`El componente opera el input a través del signal de la query.`,
    entrega: partes(
      $localize`${HUECO}:viewChild: entrega el elemento como signal. Escribe algo y usa los botones para operarlo desde el componente.`,
    ),
    campoReferenciado: $localize`Campo referenciado`,
    escribeTuNombre: $localize`Escribe tu nombre…`,
    textoLeido: partes(
      $localize`Texto leído: ${HUECO}:leido: ${HUECO}:salto: ¿Query resuelta? ${HUECO}:resuelta:`,
    ),
    vacio: $localize`(vacío)`,
    si: $localize`sí`,
    no: $localize`no`,
    enfocar: $localize`Enfocar`,
    limpiar: $localize`Limpiar`,
  };

  readonly closingSystem = VIEW_CHILD_SYSTEM;
  // viewChild() devuelve un signal; se resuelve tras inicializar la vista.
  readonly nameField = viewChild<ElementRef<HTMLInputElement>>('nameField');

  readonly typed = signal('');
  readonly typedField = form(this.typed);
  readonly resolved = computed(() => this.nameField() !== undefined);

  focusField() {
    this.nameField()?.nativeElement.focus();
  }

  clearField() {
    this.typed.set('');
    this.focusField();
  }

  readonly lines: CodeLine[] = [
    { line: '<input #nameField [formField]="typedField" />', active: false },
    { line: '', active: false },
    { line: 'nameField = viewChild<ElementRef<HTMLInputElement>>("nameField");', active: true },
    { line: '', active: false },
    { line: 'focusField() {', active: true },
    { line: '  this.nameField()?.nativeElement.focus();', active: true },
    { line: '}', active: true },
  ];
}
