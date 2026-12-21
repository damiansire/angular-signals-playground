import {
  Component,
  computed,
  signal,
  viewChild,
  ChangeDetectionStrategy,
  type WritableSignal,
} from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { COMPUTED_BASIC_SYSTEM } from '../../computed-systems';

/**
 * 2/1 · The fleet's total: nobody adds it up by hand. It is a `computed` of the three wallets, so a
 * coin in any of them reaches it by itself.
 */
@Component({
  selector: 'app-computed-signals',
  templateUrl: './computed-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CircuitoComponent],
})
export class ComputedSignalsComponent {
  readonly closingSystem = COMPUTED_BASIC_SYSTEM;
  readonly billeteras: readonly {
    readonly id: string;
    readonly monedas: WritableSignal<number>;
  }[] = [
    { id: 'capitan', monedas: signal(10) },
    { id: 'naveA', monedas: signal(10) },
    { id: 'naveB', monedas: signal(10) },
  ];
  readonly flota = computed(() => this.billeteras.reduce((suma, b) => suma + b.monedas(), 0));
  /** Angie asks to change one wallet (J9): until then the hand points at Nave A's. */
  private readonly cambio = signal(false);

  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  readonly enlaces: EnlaceCircuito[] = this.billeteras.map((b) => ({ de: b.id, a: 'flota' }));
  readonly nodos = computed<NodoCircuito[]>(() => [
    ...this.billeteras.map((b, i) => ({
      id: b.id,
      nombre: b.id,
      valor: String(b.monedas()),
      tono: 'fuente' as const,
      col: 1,
      fila: i + 1,
      accion: `Darle una moneda a ${b.id}`,
    })),
    {
      id: 'flota',
      nombre: 'flota',
      valor: String(this.flota()),
      tono: 'derivado',
      col: 2,
      fila: 1,
      alto: 3,
      cerrado: true,
      accion: 'Intentar escribir el total a mano',
    },
  ]);

  constructor() {
    guiarConLaMano(() => (this.cambio() ? null : '[data-nodo="naveA"]'));
  }

  alTocar(id: string) {
    const billetera = this.billeteras.find((b) => b.id === id);
    // Un computed no tiene `set`: la única forma de cambiarlo es cambiar de lo que depende.
    if (!billetera) {
      this.circuito()?.rebotar('flota', 'es derivado');
      return;
    }
    billetera.monedas.update((m) => m + 1);
    this.cambio.set(true);
  }

  readonly lines: CodeLine[] = [
    { line: 'capitan = signal(10);', active: false },
    { line: 'naveA = signal(10);', active: false },
    { line: 'naveB = signal(10);', active: false },
    { line: 'flota = computed(() => {', active: true },
    { line: '  return this.capitan() + this.naveA() + this.naveB();', active: true },
    { line: '});', active: true },
  ];
}
