import { Component, ChangeDetectionStrategy, effect, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { DEBOUNCE_MANUAL_SYSTEM } from '../../debounce-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-debounced-manual',
  templateUrl: './debounced-manual.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, FormField],
})
export class DebouncedManualComponent {
  protected readonly textos = {
    sinRxjsUnEffectArmaUnTimeout: $localize`Sin RxJS: un effect arma un setTimeout y onCleanup cancela el anterior en cada tecla.`,
    escribeRapidoYFrena: $localize`Escribe rápido y después frena.`,
    elValorDebouncedAparece: $localize`El valor debounced solo aparece 400ms después de la última tecla (igual que con RxJS).`,
    buscar: $localize`Buscar`,
    escribeAlgo: $localize`Escribe algo…`,
    inmediato: partes($localize`Inmediato: ${HUECO}:consulta:`),
    vacio: $localize`(vacío)`,
  };

  readonly closingSystem = DEBOUNCE_MANUAL_SYSTEM;
  readonly query = signal('');
  readonly queryField = form(this.query);
  readonly debounced = signal('');

  constructor() {
    effect((onCleanup) => {
      const value = this.query();
      const id = setTimeout(() => this.debounced.set(value), 400);
      // Cada tecla cancela el timer anterior antes de arrancar el nuevo.
      onCleanup(() => clearTimeout(id));
    });
  }

  readonly lines: CodeLine[] = [
    { line: 'effect((onCleanup) => {', active: true },
    { line: '  const value = this.query();', active: true },
    { line: '  const id = setTimeout(() => {', active: true },
    { line: '    this.debounced.set(value);', active: true },
    { line: '  }, 400);', active: true },
    { line: '  onCleanup(() => clearTimeout(id));', active: true },
    { line: '});', active: false },
  ];
}
