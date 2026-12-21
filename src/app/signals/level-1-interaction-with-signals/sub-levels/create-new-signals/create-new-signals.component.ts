import { Component, computed, signal, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { READ_SIGNAL_SYSTEM } from '../../signals-systems';

/**
 * 1/4 · Counting what is inside: `monedas` is the box, `monedas()` what it holds. Remache's coins
 * start at 7, the same box the challenge doubles.
 */
@Component({
  selector: 'app-create-new-signals',
  imports: [ManipulableSystemComponent, CodeComponent, CircuitoComponent],
  templateUrl: './create-new-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateNewSignalsComponent {
  protected readonly textos = {
    monedas: $localize`monedas`,
    monedasLlamado: $localize`monedas()`,
    monedasUpdate: $localize`monedas.update()`,
  };

  readonly closingSystem = READ_SIGNAL_SYSTEM;
  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  readonly monedas = signal(7);
  /** Qué devolvió la última lectura. Sale del signal real: sin paréntesis, `typeof` da `function`. */
  readonly lectura = signal({ expresion: $localize`monedas()`, resultado: '7' });
  /** Angie asks to call the box once (J9): until then the hand points at `monedas()`. */
  private readonly llamo = signal(false);

  readonly enlaces: EnlaceCircuito[] = [{ de: 'monedas', a: 'tablero' }];
  readonly nodos = computed<NodoCircuito[]>(() => [
    {
      id: 'monedas',
      nombre: $localize`monedas`,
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

  constructor() {
    guiarConLaMano(() => (this.llamo() ? null : '[data-guia="llamar"]'));
  }

  leerSinLlamar() {
    this.lectura.set({ expresion: $localize`monedas`, resultado: typeof this.monedas });
    this.circuito()?.rebotar('monedas', 'ƒ');
  }

  /** Leer no avisa a nadie: el nodo se entera de que lo miraron, pero no sale ningún pulso. */
  leer() {
    this.lectura.set({ expresion: $localize`monedas()`, resultado: String(this.monedas()) });
    this.circuito()?.reaccionar('monedas');
    this.llamo.set(true);
  }

  cobrar() {
    this.monedas.update((m) => m + 1);
    this.lectura.set({ expresion: $localize`monedas()`, resultado: String(this.monedas()) });
  }

  readonly lines: CodeLine[] = [{ line: $localize`monedas = signal(7);`, active: true }];
  readonly htmlLines: CodeLine[] = [
    { line: '<div>', active: false },
    { line: '     <span>', active: false },
    { line: $localize`            monedas()`, active: true },
    { line: '     </span>', active: false },
    { line: '</div>', active: false },
  ];
}
