import { Component, ChangeDetectionStrategy, computed, effect, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { ON_CLEANUP_SYSTEM } from '../../after-render-systems';

@Component({
  selector: 'app-on-cleanup',
  templateUrl: './on-cleanup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class OnCleanupComponent {
  protected readonly textos = {
    onCleanupLimpiaUnEffect: $localize`onCleanup() limpia un effect antes de que vuelva a correr o cuando el componente se destruye: así no quedan leaks.`,
    prendeYApagaElCronometro: $localize`Prende y apaga el cronómetro varias veces.`,
    alApagarHaceClearInterval: $localize`Al apagar, onCleanup hace clearInterval: el tick se detiene y se cuenta una limpieza.`,
    ticksYLimpiezas: (limpiezas: number) => $localize`ticks · limpiezas: ${limpiezas}:limpiezas:`,
    apagar: $localize`Apagar (dispara onCleanup)`,
    encender: $localize`Encender`,
  };

  readonly closingSystem = ON_CLEANUP_SYSTEM;
  readonly running = signal(false);
  readonly ticks = signal(0);
  readonly cleanups = signal(0);

  constructor() {
    effect((onCleanup) => {
      if (this.running()) {
        const id = setInterval(() => this.ticks.update((t) => t + 1), 1000);
        // onCleanup corre antes de re-ejecutar el effect o al destruir el componente.
        onCleanup(() => {
          clearInterval(id);
          this.cleanups.update((c) => c + 1);
        });
      }
    });
  }

  toggle() {
    this.running.update((value) => !value);
  }

  readonly lines = computed<CodeLine[]>(() => [
    { line: 'effect((onCleanup) => {', active: true },
    { line: '  if (this.running()) {', active: this.running() },
    { line: '    const id = setInterval(() => {', active: this.running() },
    { line: '      this.ticks.update((t) => t + 1);', active: this.running() },
    { line: '    }, 1000);', active: this.running() },
    { line: '    onCleanup(() => clearInterval(id));', active: true },
    { line: '  }', active: false },
    { line: '});', active: false },
  ]);
}
