import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { WHAT_IS_SIGNAL_SYSTEM } from '../../signals-systems';
import { HUECO, partes } from '../../../../libs/textos';

/** Valores de muestra de cada tipo: tocar un signal lo hace pasar al siguiente. */
const MUESTRAS: Record<string, readonly string[]> = {
  Number: ['0', '3', '10'],
  String: ['"Remache"', $localize`"Nave A"`],
  Boolean: ['false', 'true'],
  Object: ['{}', $localize`{monedas: 3}`],
  Array: ['[]', $localize`["repuestos"]`],
};

/** What each value is on Remache's slate: the same five things the society keeps (1/1). */
const NOMBRES: Record<string, string> = {
  Number: $localize`monedas`,
  String: $localize`nave`,
  Boolean: $localize`vuela`,
  Object: $localize`ficha`,
  Array: $localize`carga`,
};

/** Una estrella alrededor del consumidor: cada tipo tiene su propio cable hasta él. */
const LUGARES: Record<string, { col: number; fila: number }> = {
  Number: { col: 1, fila: 1 },
  String: { col: 2, fila: 1 },
  Boolean: { col: 3, fila: 1 },
  Object: { col: 1, fila: 2 },
  Array: { col: 3, fila: 2 },
};

@Component({
  selector: 'app-what-is-signals',
  imports: [ManipulableSystemComponent, CircuitoComponent, CodeComponent],
  templateUrl: './what-is-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WhatIsSignalsComponent {
  protected readonly textos = {
    signalWrapperEsUnaMetafora: partes(
      $localize`SignalWrapper${HUECO}:tipo: es una metáfora para entender la idea; no es API real de Angular.`,
    ),
  };

  readonly closingSystem = WHAT_IS_SIGNAL_SYSTEM;
  readonly clickCount = signal(0);
  readonly dataTypes = signal([
    { text: 'Number', isContainer: false, muestra: 0 },
    { text: 'String', isContainer: false, muestra: 0 },
    { text: 'Boolean', isContainer: false, muestra: 0 },
    { text: 'Object', isContainer: false, muestra: 0 },
    { text: 'Array', isContainer: false, muestra: 0 },
  ]);
  /** Lo último que le llegó al consumidor: solo se entera de lo que está envuelto. */
  private readonly ultimo = signal('…');

  readonly nodos = computed<NodoCircuito[]>(() => [
    ...this.dataTypes().map((type) => ({
      id: type.text,
      nombre: NOMBRES[type.text],
      valor: MUESTRAS[type.text][type.muestra],
      tono: type.isContainer ? ('fuente' as const) : ('caja' as const),
      ...LUGARES[type.text],
      accion: type.isContainer
        ? $localize`Cambiar el valor de ${NOMBRES[type.text]}:nombre:`
        : $localize`Guardar ${NOMBRES[type.text]}:nombre: en una caja que avisa`,
    })),
    {
      // The plaza's board: it only hears about what is in a box that warns.
      id: 'pantalla',
      nombre: $localize`tablero`,
      valor: this.ultimo(),
      tono: 'consumidor',
      col: 2,
      fila: 2,
    },
  ]);

  /** El cable nace con el envoltorio: una caja suelta no tiene a quién avisarle. */
  readonly enlaces = computed<EnlaceCircuito[]>(() =>
    this.dataTypes()
      .filter((type) => type.isContainer)
      .map((type) => ({ de: type.text, a: 'pantalla' })),
  );

  constructor() {
    // Angie asks to put every value in a box: the hand goes to the first one still on the slate.
    guiarConLaMano(() => {
      const suelto = this.dataTypes().find((type) => !type.isContainer);
      return suelto ? `[data-nodo="${suelto.text}"]` : null;
    });
  }

  alTocar(id: string) {
    const tipo = this.dataTypes().find((type) => type.text === id);
    if (!tipo) return;
    if (!tipo.isContainer) {
      this.convertToContainer(id);
      return;
    }
    const muestra = (tipo.muestra + 1) % MUESTRAS[id].length;
    this.dataTypes.update((types) =>
      types.map((type) => (type.text === id ? { ...type, muestra } : type)),
    );
    this.ultimo.set(MUESTRAS[id][muestra]);
  }

  convertToContainer(id: string) {
    if (!this.dataTypes().some((type) => type.text === id)) return;
    this.dataTypes.update((types) =>
      types.map((type) => (type.text === id ? { ...type, isContainer: true } : type)),
    );
    this.clickCount.update((n) => n + 1);
  }

  readonly signalWrapperLines: CodeLine[] = [
    {
      line: 'export class SignalWrapper<T> {',
      active: false,
    },
    {
      line: '  private _signal: Signal<T>;',
      active: false,
    },
    {
      line: '  constructor(initialValue: T) {',
      active: false,
    },
    {
      line: '    this._signal = signal(initialValue);',
      active: false,
    },
    { line: '  }', active: false },
    { line: '}', active: false },
  ];
}
