import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  viewChild,
} from '@angular/core';
import { sinMovimiento } from '../../libs/muelle';
import type { EstadoDeParte } from './tesoreria.component';

/**
 * The beacon, the building of chapter 3: an effect. Its three parts are the three challenges: the tower
 * (what it depends on), the lamp (what it does) and the switch (its cleanup). Its light is a real `effect()`
 * that reads the coins, so it flashes when they change and never on its own. Stands on (0, 0).
 */
@Component({
  // An SVG element can only be hosted by attribute.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[app-baliza]',
  template: `
    <svg:g #destello class="obra__destello">
      <svg:circle cy="-132" r="104" />
      <svg:circle cy="-132" r="70" />
      <svg:circle cy="-132" r="42" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(0)">
      <svg:path d="M-34 6L-23 -92H23L34 6Z" fill="#cbbcf2" />
      <svg:path d="M-31 -22L-28 -50H28L31 -22Z" fill="#fff8e6" />
      <svg:path d="M-9 6V-10A9 9 0 0 1 9 -10V6Z" fill="#6a5a8f" />
      <svg:rect x="-46" y="-3" width="92" height="12" rx="5" fill="#c3ad82" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(1)">
      <svg:path d="M-24 -104V-134A24 24 0 0 1 24 -134V-104Z" fill="#ff5a4a" />
      <svg:path class="obra__brillo" d="M-12 -136A13 13 0 0 1 -2 -147" />
      <svg:rect x="-33" y="-106" width="66" height="14" rx="5" fill="#85553a" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(2)">
      <svg:path d="M44 6V-34H50V6Z" fill="#85553a" />
      <svg:rect x="33" y="-66" width="28" height="36" rx="6" fill="#ffd58c" />
      <svg:path d="M47 -48L55 -60" stroke-width="5" />
      <svg:circle cx="47" cy="-48" r="4" fill="#2b1b33" />
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalizaComponent {
  readonly estados = input.required<readonly EstadoDeParte[]>();
  /** The value it reads: it does not matter which one, only that it changed. */
  readonly lee = input.required<unknown>();

  private readonly destello = viewChild.required<ElementRef<SVGGElement>>('destello');
  private readonly conLampara = computed(() => this.estados()[1] === 'en-pie');

  constructor() {
    effect((antesDeRepetir) => {
      this.lee();
      if (!this.conLampara() || sinMovimiento()) return;
      const luz = this.destello().nativeElement.animate(
        { opacity: [0, 1, 0.55, 0], scale: [0.7, 1, 1.04, 1.1] },
        { duration: 900, easing: 'ease-out' },
      );
      antesDeRepetir(() => luz.cancel());
    });
  }

  protected estado(parte: number): string {
    return `obra__parte--${this.estados()[parte]}`;
  }
}
