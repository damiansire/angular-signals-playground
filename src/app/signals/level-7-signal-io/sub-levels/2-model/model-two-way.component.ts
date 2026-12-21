import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { RatingComponent } from './rating/rating.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { MODEL_SYSTEM } from '../../io-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-model-two-way',
  templateUrl: './model-two-way.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, RatingComponent],
})
export class ModelTwoWayComponent {
  protected readonly textos = {
    modelHabilitaTwoWay: $localize`model() habilita el binding two-way con [(value)].`,
    tocaLasEstrellas: $localize`Toca las estrellas o resetea desde el padre.`,
    elValorSeSincroniza: $localize`El valor se sincroniza hijo↔padre en ambos sentidos.`,
    elValorEstaSincronizado: partes(
      $localize`Toca las estrellas (cambia el hijo) o resetea desde el padre: el valor está ${HUECO}:inicioNegrita:sincronizado${HUECO}:finNegrita: en ambos sentidos.`,
    ),
    valorEnElPadre: partes($localize`Valor en el padre: ${HUECO}:valor: / 5`),
    resetearDesdeElPadre: $localize`Resetear desde el padre`,
  };

  readonly closingSystem = MODEL_SYSTEM;
  // El padre tiene un signal y lo enlaza two-way con [(value)].
  readonly rating = signal(3);

  reset() {
    this.rating.set(0);
  }

  readonly lines: CodeLine[] = [
    { line: $localize`// En el hijo:`, active: false },
    { line: 'value = model(0);', active: true },
    { line: '', active: false },
    { line: $localize`// En el padre:`, active: false },
    { line: 'rating = signal(3);', active: false },
    { line: '<app-rating [(value)]="rating" />', active: true },
    { line: '', active: false },
    { line: $localize`// Cambia el hijo -> cambia el padre, y viceversa.`, active: false },
  ];
}
