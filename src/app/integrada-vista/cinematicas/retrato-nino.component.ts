import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { dibujarNene } from '../lore-inicial/lore-dibujo';

/** The kid's portrait in the dialog: the porthole of the lore's ark, with the same kid in it. */
@Component({
  selector: 'app-retrato-nino',
  template: `
    <svg viewBox="-44 -44 88 88">
      <circle r="40" fill="#ffc65c" />
      <g #nene></g>
      <circle r="40" fill="none" stroke="#24172b" stroke-width="5" />
    </svg>
  `,
  styles: `
    :host {
      display: contents;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetratoNinoComponent {
  private readonly nene = viewChild.required<ElementRef<SVGGElement>>('nene');

  constructor() {
    afterNextRender(() => dibujarNene(this.nene().nativeElement));
  }
}
