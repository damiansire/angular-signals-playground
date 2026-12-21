import { Component, ChangeDetectionStrategy, computed, effect, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { CUSTOM_EQUAL_SYSTEM } from '../../equality-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-custom-equal',
  templateUrl: './custom-equal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ColumnAndCodeLayoutComponent, ManipulableSystemComponent],
})
export class CustomEqualComponent {
  protected readonly textos = {
    conEqualDefines: $localize`Con la opción equal defines cuándo dos valores se consideran iguales (por valor).`,
    tocaMismoName: $localize`Toca 'Mismo name' varias veces y compáralo con la anterior.`,
    aquiNoNotifica: $localize`Aquí un objeto nuevo con el mismo name NO notifica: equal lo considera igual.`,
    notificaciones: partes($localize`Notificaciones: ${HUECO}:cuantas:`),
    mismoName: $localize`Mismo name (objeto nuevo) → NO notifica`,
    cambiarNombre: $localize`Cambiar nombre → notifica`,
  };

  readonly closingSystem = CUSTOM_EQUAL_SYSTEM;
  // equal custom: dos usuarios son "iguales" si tienen el mismo name.
  readonly user = signal({ name: 'Ada' }, { equal: (a, b) => a.name === b.name });

  private readonly runs = signal(0);
  readonly notifications = computed(() => Math.max(0, this.runs() - 1));

  constructor() {
    effect(() => {
      this.user();
      this.runs.update((n) => n + 1);
    });
  }

  // Objeto nuevo, MISMO name -> equal() === true -> NO notifica (a diferencia del default).
  setSameName() {
    this.user.set({ name: this.user().name });
  }

  setOtherName() {
    this.user.set({ name: this.user().name === 'Ada' ? 'Grace' : 'Ada' });
  }

  readonly lines: CodeLine[] = [
    { line: 'user = signal(', active: false },
    { line: "  { name: 'Ada' },", active: false },
    { line: '  { equal: (a, b) => a.name === b.name }', active: true },
    { line: ');', active: false },
    { line: '', active: false },
    { line: $localize`user.set({ name: 'Ada' }); // mismo name -> NO notifica`, active: true },
  ];
}
