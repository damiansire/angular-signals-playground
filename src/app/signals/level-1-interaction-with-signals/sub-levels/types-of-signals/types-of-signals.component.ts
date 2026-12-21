import {
  Component,
  computed,
  isSignal,
  isWritableSignal,
  signal,
  viewChild,
  ChangeDetectionStrategy,
  Signal,
} from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { EnlaceCircuito, NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { SIGNAL_TYPES_SYSTEM } from '../../signals-systems';
import { HUECO, partes } from '../../../../libs/textos';

/** What the other two ships hold: the society's total adds them to this wallet. */
const LAS_OTRAS = 20;

interface SignalKind {
  id: string;
  label: string;
  writable: boolean;
  description: string;
  code: CodeLine[];
}

@Component({
  selector: 'app-types-of-signals',
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, CircuitoComponent],
  templateUrl: './types-of-signals.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypesOfSignalsComponent {
  protected readonly textos = {
    probar: partes($localize`Probar ${HUECO}:set:`),
    escribible: $localize`escribible`,
    soloLectura: $localize`solo lectura`,
  };

  readonly closingSystem = SIGNAL_TYPES_SYSTEM;
  /** 1/3 · The three boxes of the society: a ship's wallet, what the neighbor sees, the total. */
  readonly kinds: SignalKind[] = [
    {
      id: 'writable',
      label: 'WritableSignal',
      writable: true,
      description: $localize`La billetera: nace con signal(). Se lee y se escribe.`,
      code: [
        { line: $localize`billetera = signal(10);`, active: true },
        { line: $localize`billetera.set(5);`, active: false },
        { line: $localize`billetera.update((m) => m + 1);`, active: false },
      ],
    },
    {
      id: 'readonly',
      label: $localize`Signal (solo lectura)`,
      writable: false,
      description: $localize`Lo que ve el vecino: nace con asReadonly(). Solo se lee.`,
      code: [
        { line: $localize`private _billetera = signal(10);`, active: false },
        { line: $localize`vecino = this._billetera.asReadonly();`, active: true },
      ],
    },
    {
      id: 'computed',
      label: 'Computed',
      writable: false,
      description: $localize`El total de la sociedad: nace con computed(). Solo se lee.`,
      code: [{ line: $localize`total = computed(() => billetera() + otras());`, active: true }],
    },
  ];

  // Instancias reales de cada tipo, para introspeccionarlas con los helpers.
  private readonly writableSample = signal(10);
  private readonly otras = signal(LAS_OTRAS);
  private readonly samples: Record<string, Signal<number>> = {
    writable: this.writableSample,
    readonly: this.writableSample.asReadonly(),
    computed: computed(() => this.writableSample() + this.otras()),
  };
  /** Angie asks to touch every box (J9): the hand goes to the first one not seen yet. */
  private readonly vistos = signal<ReadonlySet<string>>(new Set());

  private readonly circuito = viewChild<CircuitoComponent>('circuito');

  readonly selectedId = signal('writable');
  readonly selected = computed(
    () => this.kinds.find((k) => k.id === this.selectedId()) ?? this.kinds[0],
  );
  readonly lines = computed<CodeLine[]>(() => this.selected().code);

  // isSignal() / isWritableSignal() sobre la instancia real seleccionada.
  readonly introspection = computed(() => {
    const sample = this.samples[this.selectedId()];
    return {
      isSignal: isSignal(sample),
      isWritableSignal: isWritableSignal(sample),
    };
  });

  /** Son instancias reales de una sola fuente: escribir el writable mueve a las tres. */
  readonly enlaces: EnlaceCircuito[] = [
    { de: 'writable', a: 'readonly' },
    { de: 'writable', a: 'computed' },
  ];

  readonly nodos = computed<NodoCircuito[]>(() => [
    { ...this.nodoDe('writable', $localize`billetera`, 'fuente'), col: 1, fila: 1, alto: 2 },
    { ...this.nodoDe('readonly', $localize`vecino`, 'fuente'), col: 2, fila: 1, cerrado: true },
    { ...this.nodoDe('computed', 'total', 'derivado'), col: 2, fila: 2, cerrado: true },
  ]);

  private nodoDe(id: string, nombre: string, tono: NodoCircuito['tono']) {
    return {
      id,
      nombre,
      tono,
      valor: String(this.samples[id]()),
      accion: $localize`Ver cómo se crea ${nombre}:nombre:`,
      elegido: id === this.selectedId(),
    };
  }

  constructor() {
    guiarConLaMano(() => {
      const falta = this.kinds.find((k) => !this.vistos().has(k.id));
      return falta ? `[data-nodo="${falta.id}"]` : null;
    });
  }

  select(id: string) {
    this.selectedId.set(id);
    this.vistos.update((vistos) => new Set(vistos).add(id));
  }

  /** Se lo pregunta a la instancia real, no a un booleano nuestro: `set` existe o no existe. */
  probarSet() {
    const id = this.selectedId();
    if (isWritableSignal(this.samples[id])) this.writableSample.update((n) => n + 1);
    else this.circuito()?.rebotar(id, $localize`no tiene .set()`);
  }
}
