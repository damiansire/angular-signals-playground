import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { UPDATE_SIGNAL_SYSTEM } from '../../signals-systems';

/** Los últimos eslabones alcanzan para ver la cadena, y el alto de la card no crece con el uso. */
const ESLABONES = 5;
/** Remache's savings before her first job, and what she charges for fixing an engine. */
const AHORROS = 10;
const COBRO = 3;
/** "Toca cobrar varias veces": after this many, Angie says what to look at (J9). */
const COBROS_QUE_PIDE = 3;

/** 1/6 · The first payment: each charge starts from what Remache already had. */
@Component({
  selector: 'app-update-signal',
  templateUrl: './update-signal.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CircuitoComponent],
})
export class UpdateSignalComponent {
  protected readonly textos = {
    cobrar3: $localize`Cobrar 3`,
  };

  readonly closingSystem = UPDATE_SIGNAL_SYSTEM;
  readonly monedas = signal(AHORROS);
  readonly cobros = signal(0);

  readonly enlaces: EnlaceCircuito[] = [{ de: 'monedas', a: 'tablero' }];
  readonly nodos = computed<NodoCircuito[]>(() => [
    {
      id: 'monedas',
      nombre: 'remache',
      valor: String(this.monedas()),
      tono: 'fuente',
      col: 1,
      fila: 1,
    },
    {
      id: 'tablero',
      nombre: $localize`tablero`,
      valor: String(this.monedas()),
      tono: 'consumidor',
      col: 2,
      fila: 1,
    },
  ]);
  /** Each link of the chain came out of the one before: what there was, and what there is. */
  readonly cadena = computed(() => {
    const hechos = this.cobros();
    const desde = Math.max(1, hechos - ESLABONES + 1);
    return Array.from({ length: Math.max(0, hechos - desde + 1) }, (_, i) => {
      const despues = AHORROS + (desde + i) * COBRO;
      return { antes: despues - COBRO, despues };
    });
  });

  constructor() {
    // A new selector for every charge: "Muéstrame" stops when the page points at the same thing.
    guiarConLaMano(() =>
      this.cobros() < COBROS_QUE_PIDE ? `[data-guia="cobrar-${this.cobros()}"]` : null,
    );
  }

  cobrar() {
    this.monedas.update((m) => m + COBRO);
    this.cobros.update((n) => n + 1);
    // eslint-disable-next-line no-console -- demo didactica: refleja el console.log mostrado en pantalla
    console.log(this.monedas());
  }

  readonly lines: CodeLine[] = [
    { line: $localize`monedas = signal(${AHORROS}:ahorros:);`, active: false },
    { line: $localize`cobrar() {`, active: false },
    { line: $localize`  this.monedas.update((m) => m + ${COBRO}:cobro:);`, active: true },
    { line: $localize`  console.log(this.monedas());`, active: false },
    { line: '}', active: false },
  ];
}
