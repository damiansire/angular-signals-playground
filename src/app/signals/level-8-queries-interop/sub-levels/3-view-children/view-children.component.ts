import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  computed,
  signal,
  viewChildren,
} from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { VIEW_CHILDREN_SYSTEM } from '../../queries-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-view-children',
  templateUrl: './view-children.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class ViewChildrenComponent {
  protected readonly textos = {
    viewChildrenEntregaTodos: $localize`viewChildren() entrega TODOS los elementos que matchean, como un signal que se actualiza solo.`,
    agregaYQuitaNombres: $localize`Agrega y quita nombres.`,
    elConteoSigueALaLista: $localize`El conteo de elementos encontrados sigue a la lista sin que lo actualices a mano.`,
    elementosEncontrados: partes($localize`Elementos encontrados: ${HUECO}:cuantos:`),
    agregar: $localize`Agregar`,
    quitar: $localize`Quitar`,
  };

  readonly closingSystem = VIEW_CHILDREN_SYSTEM;
  readonly names = signal<string[]>(['Ada', 'Alan', 'Grace']);

  // viewChildren() devuelve un signal con TODOS los elementos que matchean.
  private readonly chips = viewChildren<ElementRef<HTMLElement>>('chip');
  readonly chipCount = computed(() => this.chips().length);

  private readonly pool = ['Ada', 'Alan', 'Grace', 'Linus', 'Margaret', 'Donald'];

  add() {
    const next = this.pool[this.names().length % this.pool.length];
    this.names.update((list) => [...list, next]);
  }

  removeLast() {
    this.names.update((list) => list.slice(0, -1));
  }

  readonly lines: CodeLine[] = [
    { line: '@for (n of names(); track $index) {', active: false },
    { line: '  <span #chip>{{ n }}</span>', active: false },
    { line: '}', active: false },
    { line: '', active: false },
    { line: 'chips = viewChildren("chip");', active: true },
    { line: 'chipCount = computed(() => this.chips().length);', active: true },
  ];
}
