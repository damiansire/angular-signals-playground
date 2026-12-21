import { DatePipe } from '@angular/common';
import { Component, output, effect, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { RelojesDelHijo } from '../../../relojes-del-hijo';

@Component({
  selector: 'app-component-destroy',
  imports: [DatePipe],
  templateUrl: './component-destroy.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentDestroyComponent {
  protected readonly textos = {
    relojDelHijo: $localize`Reloj del hijo`,
    actualizarHora: $localize`Actualizar hora`,
    apagarIntervalo: $localize`Apagar intervalo`,
    prenderIntervalo: $localize`Prender intervalo`,
  };

  /** Del padre, igual que en 3/2: así la única diferencia entre los dos hijos es el onCleanup. */
  readonly relojes = input.required<RelojesDelHijo>();
  readonly autoRefreshEvent = output<boolean>();
  readonly currentTime = signal(new Date());
  readonly autoRefresh = signal(false);
  constructor() {
    effect((onCleanup) => {
      if (this.autoRefresh()) {
        const id = setInterval(() => this.latir(), 1000);
        this.relojes().registrar(id);
        // Es la lección del onCleanup idiomático: corre al re-evaluar el effect (apagar el
        // intervalo) Y cuando el effect muere con el componente, que es justo el caso que la rama
        // else de 3/2 nunca alcanza. Por eso acá destruirlo sí frena los latidos.
        onCleanup(() => clearInterval(id));
      }
    });
  }

  refreshTime() {
    this.currentTime.set(new Date());
  }
  toggleAutoRefresh() {
    this.autoRefreshEvent.emit(!this.autoRefresh());
    this.autoRefresh.update((v) => !v);
  }

  private latir() {
    const ahora = new Date();
    this.currentTime.set(ahora);
    this.relojes().latir(ahora);
  }
}
