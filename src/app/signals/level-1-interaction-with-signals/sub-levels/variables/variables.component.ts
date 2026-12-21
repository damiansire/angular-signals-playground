import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { CircuitoComponent } from '../../../../components-draw/circuito/circuito.component';
import { NodoCircuito } from '../../../../components-draw/circuito/circuito.modelo';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { guiarConLaMano } from '../../../../components-atom/guia-de-la-pagina/guia-de-la-pagina';
import { PLAIN_VARIABLE_SYSTEM } from '../../signals-systems';

/** What the society keeps on Remache's slate: each type of value, with the name it goes by. */
interface LoQueSeGuarda {
  readonly tipo: string;
  /** The variable's name in the code. */
  readonly nombre: string;
  readonly ejemplos: readonly string[];
}

const LO_QUE_SE_GUARDA: readonly LoQueSeGuarda[] = [
  { tipo: 'Number', nombre: $localize`monedas`, ejemplos: ['0', '3', '10', '1000'] },
  { tipo: 'String', nombre: $localize`nave`, ejemplos: ['"Remache"', $localize`"Nave A"`] },
  { tipo: 'Boolean', nombre: $localize`vuela`, ejemplos: ['false', 'true'] },
  {
    tipo: 'Object',
    nombre: $localize`ficha`,
    ejemplos: [$localize`{ monedas: 10 }`, $localize`{ nave: "Remache" }`],
  },
  {
    tipo: 'Array',
    nombre: $localize`carga`,
    ejemplos: ['[]', $localize`["repuestos", "combustible"]`],
  },
];

/**
 * 1/1 · Remache's slate: before signals, a value lives in a variable. `const` is a name that does
 * not change; `let`, the coins, which do. Writing it down tells nobody.
 */
@Component({
  selector: 'app-variables',
  imports: [ManipulableSystemComponent, CircuitoComponent, CodeComponent],
  templateUrl: './variables.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VariablesComponent {
  protected readonly textos = {
    queGuardar: $localize`Qué guardar`,
    valor: $localize`Valor`,
  };

  readonly closingSystem = PLAIN_VARIABLE_SYSTEM;
  readonly loQueSeGuarda = LO_QUE_SE_GUARDA;
  readonly elegido = signal(LO_QUE_SE_GUARDA[0]);
  readonly valor = signal(LO_QUE_SE_GUARDA[0].ejemplos[0]);
  /** Angie asks for two touches: what to keep, and then a value (J9). */
  private readonly tocoElTipo = signal(false);
  private readonly tocoElValor = signal(false);

  readonly lines = computed<CodeLine[]>(() =>
    ['var', 'const', 'let'].map((clave) => ({
      line: `${clave} ${this.elegido().nombre} = ${this.valor()}`,
      active: false,
    })),
  );

  /** Three boxes and no link: a variable keeps the value and tells nobody. `const` is locked. */
  readonly cajas = computed<NodoCircuito[]>(() =>
    ['var', 'const', 'let'].map((nombre, i) => ({
      id: nombre,
      nombre,
      valor: this.valor(),
      tono: 'caja',
      cerrado: nombre === 'const',
      col: i + 1,
      fila: 1,
    })),
  );

  constructor() {
    // The first chip that is not chosen yet: touching it is the point, not which one.
    guiarConLaMano(() =>
      !this.tocoElTipo()
        ? '[data-guia="tipo"]:not([aria-pressed="true"])'
        : !this.tocoElValor()
          ? '[data-guia="valor"]:not([aria-pressed="true"])'
          : null,
    );
  }

  elegirTipo(tipo: LoQueSeGuarda) {
    this.elegido.set(tipo);
    // The code below has to speak about the type just chosen, with one of its values.
    this.valor.set(tipo.ejemplos[0]);
    this.tocoElTipo.set(true);
  }

  elegirValor(valor: string) {
    this.valor.set(valor);
    if (this.tocoElTipo()) this.tocoElValor.set(true);
  }
}
