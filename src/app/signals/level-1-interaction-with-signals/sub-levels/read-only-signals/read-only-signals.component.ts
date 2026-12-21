import { Component, ChangeDetectionStrategy, computed, signal, viewChild } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { READONLY_SIGNAL_SYSTEM } from '../../signals-systems';

/**
 * 1/7 · The forgery: Nave B gave herself a thousand coins. Only the captain's treasury writes the
 * money; everyone else gets the read-only view.
 */
@Component({
  selector: 'app-read-only-signals',
  templateUrl: './read-only-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CircuitoComponent],
})
export class ReadOnlySignalsComponent {
  protected readonly textos = {
    sumarUnoTesoreria: $localize`Sumar uno (tesorería)`,
    monedasSetMil: $localize`monedas.set(1000)`,
  };

  readonly closingSystem = READONLY_SIGNAL_SYSTEM;
  // Solo la tesorería puede escribir este signal (es privado).
  private readonly _monedas = signal(10);

  // Lo que se expone afuera es de SOLO LECTURA: se puede leer pero no .set()/.update().
  readonly monedas = this._monedas.asReadonly();

  /** Angie asks for two touches, in order: from the treasury, then from outside (J9). */
  private readonly sumoAdentro = signal(false);
  private readonly probaronAfuera = signal(false);

  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  readonly enlaces: EnlaceCircuito[] = [
    { de: '_monedas', a: 'monedas' },
    { de: 'monedas', a: 'tablero' },
  ];
  readonly nodos = computed<NodoCircuito[]>(() => {
    const valor = String(this.monedas());
    return [
      { id: '_monedas', nombre: $localize`tesorería`, valor, tono: 'fuente', col: 1, fila: 1 },
      {
        id: 'monedas',
        nombre: $localize`monedas`,
        valor,
        tono: 'fuente',
        col: 2,
        fila: 1,
        cerrado: true,
      },
      { id: 'tablero', nombre: $localize`tablero`, valor, tono: 'consumidor', col: 3, fila: 1 },
    ];
  });

  constructor() {
    guiarConLaMano(() =>
      !this.sumoAdentro()
        ? '[data-guia="sumar"]'
        : !this.probaronAfuera()
          ? '[data-guia="afuera"]'
          : null,
    );
  }

  /** No hay escritura que intentar: `Signal<T>` no tiene `set`. Lo único que puede pasar es rebotar. */
  escribirDesdeAfuera() {
    this.circuito()?.rebotar('monedas', $localize`no compila`);
    if (this.sumoAdentro()) this.probaronAfuera.set(true);
  }

  sumarDesdeLaTesoreria() {
    this._monedas.update((m) => m + 1);
    this.sumoAdentro.set(true);
  }

  readonly lines: CodeLine[] = [
    { line: $localize`private _monedas = signal(10);`, active: false },
    { line: '', active: false },
    { line: $localize`// asReadonly(): solo lectura hacia afuera`, active: true },
    { line: $localize`monedas = this._monedas.asReadonly();`, active: true },
    { line: '', active: false },
    { line: $localize`this._monedas.update((m) => m + 1); // ✅`, active: false },
    { line: $localize`this.monedas.set(1000); // ❌ no compila`, active: false },
  ];
}
