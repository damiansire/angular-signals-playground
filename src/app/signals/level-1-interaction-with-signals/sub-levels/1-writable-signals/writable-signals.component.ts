import {
  Component,
  viewChild,
  computed,
  signal,
  ChangeDetectionStrategy,
  type WritableSignal,
} from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { SET_SIGNAL_SYSTEM } from '../../signals-systems';

/** The starting money the captain gives each ship: what "Muéstrame" writes for whoever plays. */
const DINERO_INICIAL = 10;

/**
 * 1/5 · The starting money: each ship's wallet gets the same amount with `set`. `set` replaces: what
 * the wallet had is not added, it is thrown out.
 */
@Component({
  selector: 'app-writable-signals',
  templateUrl: './writable-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CircuitoComponent, FormField],
})
export class WritableSignalsComponent {
  protected readonly textos = {
    cuantasMonedasDaSet: $localize`Cuántas monedas da set`,
    cuanto: $localize`¿Cuánto?`,
    escribeUnNumero: $localize`Escribe un número: la billetera quedó como estaba.`,
  };

  readonly closingSystem = SET_SIGNAL_SYSTEM;
  readonly billeteras: readonly {
    readonly id: string;
    readonly nombre: string;
    readonly monedas: WritableSignal<number>;
  }[] = [
    { id: 'capitan', nombre: $localize`capitan`, monedas: signal(0) },
    { id: 'naveA', nombre: $localize`naveA`, monedas: signal(0) },
    { id: 'naveB', nombre: $localize`naveB`, monedas: signal(0) },
  ];
  // A cleared number input writes null, so the draft cannot be a plain number.
  readonly draft = signal<number | null>(null);
  readonly draftField = form(this.draft, (value) => {
    required(value);
  });
  /** Se escribió algo que no es un número. Antes el valor inválido se descartaba en silencio. */
  readonly rejected = signal(false);
  /** The wallets that already got their money (J9): the hand goes to the next one. */
  private readonly dadas = signal<ReadonlySet<string>>(new Set());
  private readonly ultima = signal(this.billeteras[0].nombre);

  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  readonly nodos = computed<NodoCircuito[]>(() =>
    this.billeteras.map((b, i) => ({
      id: b.id,
      nombre: b.nombre,
      valor: String(b.monedas()),
      tono: 'fuente',
      col: i + 1,
      fila: 1,
    })),
  );

  readonly lines = computed<CodeLine[]>(() => [
    { line: `${this.ultima()} = signal(0);`, active: true },
    { line: $localize`dar(cuanto) {`, active: false },
    { line: $localize`    this.${this.ultima()}:billetera:.set(cuanto);`, active: true },
    { line: '}', active: false },
  ]);

  constructor() {
    guiarConLaMano(() => {
      if (this.draft() === null) return '#signalSetInput';
      const falta = this.billeteras.find((b) => !this.dadas().has(b.id));
      return falta ? `[data-guia="set-${falta.id}"]` : null;
    });
  }

  setValue(id: string) {
    const billetera = this.billeteras.find((b) => b.id === id);
    const inputValue = this.draft();
    // invalid() also covers text the browser cannot parse ("1e"), which never reaches the draft.
    if (!billetera || inputValue === null || this.draftField().invalid()) {
      this.rejected.set(true);
      return;
    }
    this.rejected.set(false);
    // `set` reemplaza: el valor anterior no se suma ni se guarda, sale despedido.
    if (inputValue !== billetera.monedas()) {
      this.circuito()?.despedirValor(id, String(billetera.monedas()));
    }
    billetera.monedas.set(inputValue);
    this.ultima.set(billetera.nombre);
    this.dadas.update((dadas) => new Set(dadas).add(id));
  }

  /**
   * A click with no pointer behind it on the empty field is "Muéstrame" pointing at it: the hand
   * writes the captain's 10. Whoever taps it with a finger types their own number.
   */
  escribirPorMi(e: MouseEvent) {
    if (e.detail === 0 && this.draft() === null) this.draft.set(DINERO_INICIAL);
  }

  clearRejected() {
    if (this.rejected()) this.rejected.set(false);
  }
}
