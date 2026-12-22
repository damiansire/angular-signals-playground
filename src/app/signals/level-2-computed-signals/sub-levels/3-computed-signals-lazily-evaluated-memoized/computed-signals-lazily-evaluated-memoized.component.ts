import { Component, ChangeDetectionStrategy, computed, signal, viewChild } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { COMPUTED_MEMO_SYSTEM } from '../../computed-systems';

/** What each load adds to the network, in turn. */
const MERCADERIA = ['repuestos', 'combustible', 'semillas', 'cables'];

/**
 * 2/3 · Counting the network's cargo is expensive. A `computed` counts only when someone looks at
 * the board, and only once until the cargo changes: the opposite of Remache, who counts it all again
 * every time someone asks.
 */
@Component({
  selector: 'app-computed-signals-lazily-evaluated-memoized',
  templateUrl: './computed-signals-lazily-evaluated-memoized.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, CircuitoComponent, CodeComponent],
})
export class ComputedSignalsLazilyEvaluatedMemoizedComponent {
  protected readonly textos = {
    cargarMercaderia: $localize`Cargar mercadería`,
    tablero: $localize`tablero()`,
    cargaSetIgual: $localize`carga.set(igual)`,
    miradasYRecuentos: (miradas: number, recuentos: number) =>
      $localize`miradas = ${miradas}:miradas: · recuentos = ${recuentos}:recuentos:`,
  };

  readonly closingSystem = COMPUTED_MEMO_SYSTEM;
  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  // Un computed real con su cuenta de corridas por fuera: adentro no se puede escribir un signal, así
  // que el contador es un número común y la pantalla lo toma recién al leer. Si lo leyera siempre, el
  // computed dejaría de ser perezoso y el demo se desmentiría solo.
  readonly carga = signal<readonly string[]>(['repuestos']);
  private recuentosReales = 0;
  private readonly cuenta = computed(() => {
    this.recuentosReales++;
    return this.carga().length;
  });
  readonly recuentos = signal(0);
  readonly miradas = signal(0);
  private readonly ultimaLectura = signal($localize`sin contar`);
  /** The last touch made the computed run: its body lights up, and stays dark on a memoized look. */
  private readonly acabaDeContar = signal(false);
  /** Angie asks for two touches, in order (J9): load something, then look at the board. */
  private readonly cargo = signal(false);
  private readonly miroDespues = signal(false);

  readonly enlaces: EnlaceCircuito[] = [{ de: 'carga', a: 'tablero' }];
  readonly nodos = computed<NodoCircuito[]>(() => [
    {
      id: 'carga',
      nombre: $localize`carga`,
      valor: String(this.carga().length),
      tono: 'fuente',
      col: 1,
      fila: 1,
    },
    {
      id: 'tablero',
      nombre: $localize`tablero`,
      valor: this.ultimaLectura(),
      tono: 'derivado',
      col: 2,
      fila: 1,
      cerrado: true,
    },
  ]);

  constructor() {
    guiarConLaMano(() =>
      !this.cargo() ? '[data-guia="cargar"]' : !this.miroDespues() ? '[data-guia="mirar"]' : null,
    );
  }

  readonly lines = computed<CodeLine[]>(() => [
    { line: $localize`carga = signal(['repuestos']);`, active: false },
    { line: $localize`tablero = computed(() => {`, active: false },
    { line: $localize`  return contar(carga());`, active: this.acabaDeContar() },
    { line: '});', active: false },
  ]);

  mirar() {
    const antes = this.recuentosReales;
    this.ultimaLectura.set(String(this.cuenta()));
    this.acabaDeContar.set(this.recuentosReales > antes);
    this.miradas.update((n) => n + 1);
    this.recuentos.set(this.recuentosReales);
    this.circuito()?.reaccionar('tablero');
    if (this.cargo()) this.miroDespues.set(true);
  }

  cargar() {
    const siguiente = MERCADERIA[this.carga().length % MERCADERIA.length];
    this.carga.update((carga) => [...carga, siguiente]);
    this.acabaDeContar.set(false);
    this.cargo.set(true);
  }

  /** Mismo valor: el signal lo compara, no invalida a nadie y por el cable no sale ningún pulso. */
  repetirCarga() {
    this.carga.set(this.carga());
    this.acabaDeContar.set(false);
    this.circuito()?.reaccionar('carga');
  }
}
