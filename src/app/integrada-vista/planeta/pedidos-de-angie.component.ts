import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { IconoDelAntojoComponent } from './icono-del-antojo.component';
import type { Antojo } from './rutina';

/** The weather she is asked in: each thing has its own. */
export type Tiempo = 'sol' | 'lluvia' | 'nieve';

/** What can be asked of her, in the order of the buttons, and in which weather. */
export const ANTOJOS: readonly { cual: Antojo; nombre: string; con: readonly Tiempo[] }[] = [
  { cual: 'cafe', nombre: 'More coffee', con: ['sol', 'lluvia', 'nieve'] },
  { cual: 'vuelta', nombre: 'Run around the planet', con: ['sol', 'nieve'] },
  { cual: 'pasear', nombre: 'Stroll in the rain', con: ['lluvia'] },
  { cual: 'bailar', nombre: 'Dance', con: ['sol', 'lluvia', 'nieve'] },
  { cual: 'charco', nombre: 'Jump in a puddle', con: ['lluvia'] },
  { cual: 'patinar', nombre: 'Try skating', con: ['nieve'] },
  { cual: 'muneco', nombre: 'Build a snowman', con: ['nieve'] },
  { cual: 'bolas', nombre: 'Throw snowballs', con: ['nieve'] },
  // Not in the column: a button of its own, down in the corner.
  { cual: 'ascender', nombre: 'Rise as light', con: ['sol', 'lluvia', 'nieve'] },
];

/**
 * The buttons to ask Angie for something, and her list of what she was asked, like a to-do list
 * that goes in order. What she does with it is in `rutina.ts`.
 */
@Component({
  selector: 'app-pedidos-de-angie',
  imports: [IconoDelAntojoComponent],
  templateUrl: './pedidos-de-angie.component.html',
  styleUrl: './pedidos-de-angie.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PedidosDeAngieComponent {
  /** The buttons there are now. */
  readonly antojos = input.required<typeof ANTOJOS>();
  /** What she is doing now. */
  readonly antojo = input<Antojo | null>(null);
  /** What waits its turn. */
  readonly cola = input<readonly Antojo[]>([]);
  /** Nothing more can be asked: her list is full. */
  readonly cerrado = input(false);
  readonly pedir = output<Antojo>();
  /** Takes back the one in that place of the line. */
  readonly quitar = output<number>();
  /** Stops what she is doing now. */
  readonly cancelar = output<void>();

  /** The column; the light has its own button. */
  protected readonly enLaColumna = computed(() =>
    this.antojos().filter((a) => a.cual !== 'ascender'),
  );
  protected readonly ascender = ANTOJOS.find((a) => a.cual === 'ascender')!;

  protected nombreDe(cual: Antojo): string {
    return ANTOJOS.find((a) => a.cual === cual)!.nombre;
  }
}
