import { Component, ChangeDetectionStrategy, linkedSignal, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { LINKED_BASIC_SYSTEM } from '../../linked-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-basic-linked-signal',
  templateUrl: './basic-linked-signal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class BasicLinkedSignalComponent {
  protected readonly textos = {
    linkedSignalEsEstadoEditable: $localize`linkedSignal() es estado editable que se reinicia cuando cambia su fuente.`,
    eligeUnaOpcion: $localize`Elige una opción y después cambia la lista.`,
    tuSeleccionSeReinicia: $localize`Tu selección se reinicia a la primera opción de la nueva lista.`,
    eligeYCambia: partes(
      $localize`Elige un método de envío y luego cambia la lista: la selección se ${HUECO}:inicioNegrita:reinicia${HUECO}:finNegrita: a la primera opción.`,
    ),
    metodosDisponibles: $localize`Métodos disponibles`,
    seleccionado: partes($localize`Seleccionado: ${HUECO}:opcion:`),
    cambiarLaFuente: $localize`Cambiar la fuente`,
    listaNacional: $localize`Lista nacional`,
    listaInternacional: $localize`Lista internacional`,
  };

  readonly closingSystem = LINKED_BASIC_SYSTEM;
  // La fuente: cambiar esta lista hace que la selección se reinicie.
  readonly shippingOptions = signal<string[]>(['Ground', 'Air', 'Sea']);

  // linkedSignal: editable como un signal, pero se recalcula cuando cambia la fuente.
  readonly selectedOption = linkedSignal(() => this.shippingOptions()[0]);

  select(option: string) {
    this.selectedOption.set(option);
  }

  useDomestic() {
    this.shippingOptions.set(['Ground', 'Air']);
  }

  useInternational() {
    this.shippingOptions.set(['Air', 'Sea', 'Express']);
  }

  readonly lines: CodeLine[] = [
    { line: "shippingOptions = signal(['Ground', 'Air', 'Sea']);", active: false },
    { line: '', active: false },
    { line: 'selectedOption = linkedSignal(', active: true },
    { line: '  () => this.shippingOptions()[0]', active: true },
    { line: ');', active: true },
    { line: '', active: false },
    { line: $localize`// Sigue siendo editable como un signal:`, active: false },
    { line: "selectedOption.set('Air');", active: false },
  ];
}
