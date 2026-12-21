import { Component, ChangeDetectionStrategy, linkedSignal, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { LINKED_SOURCE_SYSTEM } from '../../linked-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-linked-signal-with-source',
  templateUrl: './linked-signal-with-source.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class LinkedSignalWithSourceComponent {
  protected readonly textos = {
    linkedSignalConSource: $localize`linkedSignal con source+computation preserva el valor si sigue siendo válido.`,
    eligeUnaOpcion: $localize`Elige una opción y cambia la lista.`,
    siTuOpcionSigue: $localize`Si tu opción sigue disponible se mantiene; si no, cae a la primera.`,
    eligeYCambia: partes(
      $localize`Elige una opción y cambia la lista: si tu elección ${HUECO}:inicioNegrita:sigue disponible${HUECO}:finNegrita: se mantiene; si no, cae a la primera.`,
    ),
    metodosDisponibles: $localize`Métodos disponibles`,
    seleccionado: partes($localize`Seleccionado: ${HUECO}:opcion:`),
    cambiarLaFuente: $localize`Cambiar la fuente`,
    listaNacional: $localize`Lista nacional`,
    listaInternacional: $localize`Lista internacional`,
  };

  readonly closingSystem = LINKED_SOURCE_SYSTEM;
  readonly shippingOptions = signal<string[]>(['Ground', 'Air', 'Sea']);

  // source + computation: si la selección previa sigue disponible, se preserva;
  // si no, cae a la primera opción.
  readonly selectedOption = linkedSignal<string[], string>({
    source: this.shippingOptions,
    computation: (options, previous) =>
      previous && options.includes(previous.value) ? previous.value : options[0],
  });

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
    { line: 'selectedOption = linkedSignal({', active: true },
    { line: '  source: this.shippingOptions,', active: true },
    { line: '  computation: (options, previous) =>', active: true },
    { line: '    previous && options.includes(previous.value)', active: true },
    { line: $localize`      ? previous.value // se preserva`, active: true },
    { line: $localize`      : options[0],   // o se reinicia`, active: true },
    { line: '});', active: true },
  ];
}
