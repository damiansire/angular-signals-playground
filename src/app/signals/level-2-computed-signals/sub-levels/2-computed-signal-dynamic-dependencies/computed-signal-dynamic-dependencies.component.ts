import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { HistoryElement } from '../../../../components/component.interface';
import { DependenciesStatusComponent } from '../../../../components/dependencies-status/dependencies-status.component';
import { EventHistoryComponent } from '../../../../components/event-history/event-history.component';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { COMPUTED_DYNAMIC_DEPS_SYSTEM } from '../../computed-systems';

/** Tope de cada historial: en la vista integrada la card no debe crecer sin fin bajo el fold con
 *  el uso. Mostramos la actividad reciente, que es lo que importa para leer las recomputaciones. */
const MAX_HISTORY = 2;

type Ruta = 'A' | 'B';

/**
 * 2/2 · The route decides which toll is read: a shipment goes through planet A or planet B, and its
 * price only listens to the toll of the route it takes. Raising the other toll wakes nobody.
 */
@Component({
  selector: 'app-computed-signal-dynamic-dependencies',
  templateUrl: './computed-signal-dynamic-dependencies.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ManipulableSystemComponent,
    CircuitoComponent,
    EventHistoryComponent,
    DependenciesStatusComponent,
    CodeComponent,
  ],
})
export class ComputedSignalDynamicDependenciesComponent {
  protected readonly textos = {
    envio: $localize`envio`,
    recalculosDeEnvio: $localize`Recálculos de envio`,
    peajesQueSubieron: $localize`Peajes que subieron`,
    peaje: $localize`peaje`,
  };

  readonly closingSystem = COMPUTED_DYNAMIC_DEPS_SYSTEM;
  readonly ruta = signal<Ruta>('A');
  readonly peajeA = signal(2);
  readonly peajeB = signal(3);
  readonly envio = computed(() => (this.ruta() === 'A' ? this.peajeA() : this.peajeB()));

  readonly envioHistory = signal<HistoryElement[]>([]);
  readonly peajesHistory = signal<HistoryElement[]>([]);
  /** Angie asks for two touches (J9): change the route, then raise the toll it does not take. */
  private readonly cambioRuta = signal(false);
  private readonly subioElOtro = signal(false);

  readonly dependencies = computed<string[]>(() => [
    $localize`ruta`,
    $localize`peaje${this.ruta()}:ruta:`,
  ]);
  readonly signalsInside = [$localize`ruta`, $localize`peajeA`, $localize`peajeB`];

  /** The cable of a toll exists only while this run reads it: if not, it hangs and carries nothing. */
  readonly enlaces = computed<EnlaceCircuito[]>(() => [
    { de: 'ruta', a: 'envio' },
    { de: 'peajeA', a: 'envio', vivo: this.ruta() === 'A' },
    { de: 'peajeB', a: 'envio', vivo: this.ruta() === 'B' },
  ]);
  readonly nodos = computed<NodoCircuito[]>(() => [
    {
      id: 'ruta',
      nombre: $localize`ruta`,
      valor: this.ruta(),
      tono: 'fuente',
      col: 1,
      fila: 1,
      accion: $localize`Cambiar de ruta`,
    },
    ...(['A', 'B'] as const).map((r, i) => ({
      id: `peaje${r}`,
      nombre: $localize`peaje${r}:ruta:`,
      valor: String(r === 'A' ? this.peajeA() : this.peajeB()),
      tono: 'fuente' as const,
      col: 1,
      fila: i + 2,
      accion: $localize`Subir el peaje ${r}:ruta:`,
    })),
    {
      id: 'envio',
      nombre: $localize`envio`,
      valor: String(this.envio()),
      tono: 'derivado',
      col: 2,
      fila: 1,
      alto: 3,
      cerrado: true,
    },
  ]);

  constructor() {
    guiarConLaMano(() => {
      if (!this.cambioRuta()) return '[data-nodo="ruta"]';
      return this.subioElOtro() ? null : `[data-nodo="peaje${this.otraRuta()}"]`;
    });
  }

  private otraRuta(): Ruta {
    return this.ruta() === 'A' ? 'B' : 'A';
  }

  alTocar(id: string) {
    if (id === 'ruta') this.cambiarRuta();
    else if (id === 'peajeA' || id === 'peajeB') this.subirPeaje(id === 'peajeA' ? 'A' : 'B');
  }

  readonly lines = computed<CodeLine[]>(() => [
    { line: $localize`const ruta = signal('A');`, active: false },
    { line: $localize`const peajeA = signal(2);`, active: false },
    { line: $localize`const peajeB = signal(3);`, active: false },
    { line: $localize`const envio = computed(() => {`, active: false },
    { line: $localize`  if (ruta() === 'A') {`, active: true },
    { line: $localize`    return peajeA();`, active: this.ruta() === 'A' },
    { line: '  } else {', active: false },
    { line: $localize`    return peajeB();`, active: this.ruta() === 'B' },
    { line: '  }', active: false },
    { line: '});', active: false },
  ]);

  subirPeaje(r: Ruta) {
    const peaje = r === 'A' ? this.peajeA : this.peajeB;
    peaje.update((p) => p + 1);
    // Only the toll of the route taken makes the price run again.
    if (this.ruta() === r) this.registrarRecomputo($localize`peaje${r}:ruta:`, this.envio());
    else if (this.cambioRuta()) this.subioElOtro.set(true);
    this.registrarPeaje($localize`peaje${r}:ruta:`, peaje());
  }

  cambiarRuta() {
    this.ruta.update((r) => (r === 'A' ? 'B' : 'A'));
    this.cambioRuta.set(true);
    this.registrarRecomputo($localize`ruta`, this.envio());
  }

  private registrarRecomputo(trigger: string, newState: number) {
    const evento = { date: new Date(), trigger, newState, isCountIncrement: false };
    this.envioHistory.update((previos) => [...previos, evento].slice(-MAX_HISTORY));
  }

  private registrarPeaje(trigger: string, newState: number) {
    const evento = { date: new Date(), trigger, newState, isCountIncrement: true };
    this.peajesHistory.update((previos) => [...previos, evento].slice(-MAX_HISTORY));
  }
}
