import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { ZONELESS_SYSTEM } from '../../zoneless-systems';

@Component({
  selector: 'app-zoneless',
  templateUrl: './zoneless.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class ZonelessComponent {
  protected readonly textos = {
    angularSeEnteraSinZone: $localize`Con signals + OnPush, Angular se entera de los cambios sin Zone.js: desde v21 arranca así.`,
    incrementaElContador: $localize`Incrementa el contador.`,
    laVistaSeActualiza: $localize`La vista se actualiza porque el signal avisa a Angular, no porque Zone.js parchee setInterval/eventos.`,
    doble: (doble: number) => $localize`doble (computed): ${doble}:doble:`,
    incrementar: $localize`Incrementar`,
    estaAppYaCorreZoneless: $localize`Esta app ya corre zoneless: OnPush + signals en todos sus componentes.`,
  };

  readonly closingSystem = ZONELESS_SYSTEM;
  readonly count = signal(0);
  readonly double = computed(() => this.count() * 2);

  increment() {
    this.count.update((value) => value + 1);
  }

  readonly lines: CodeLine[] = [
    { line: 'bootstrapApplication(App, {', active: false },
    { line: '  providers: [', active: false },
    { line: $localize`    // zoneless por defecto desde v21:`, active: true },
    { line: $localize`    // sin zone.js ni provideZoneChangeDetection()`, active: true },
    { line: '  ],', active: false },
    { line: '});', active: false },
  ];
}
