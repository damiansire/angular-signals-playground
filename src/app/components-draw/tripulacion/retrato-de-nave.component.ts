import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  input,
  viewChild,
} from '@angular/core';
import { el } from '../../libs/svg';
import type { EquipoDeNave } from '../../libs/piezas';
import { equipoDeLaTripulacion } from './hangar';
import { dibujarNave, gradientesDeNaves } from './nave-del-prologo';

let instancias = 0;

/**
 * La cara de quien habla en la caja de diálogo: la misma nave del cielo, de frente a la charla. Sin
 * animación propia: la que se mueve es la del cielo, y el retrato solo dice quién es.
 */
@Component({
  selector: 'app-retrato-de-nave',
  template: `<svg #lienzo viewBox="-78 -64 166 116" aria-hidden="true" focusable="false"></svg>`,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RetratoDeNaveComponent {
  readonly indice = input.required<number>();
  /** What it wears, to try something on; otherwise, what that ship has on. */
  readonly equipo = input<EquipoDeNave>();
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');
  private readonly id = `rn${++instancias}`;

  constructor() {
    // Drawing is a DOM write: it belongs after render, not in a plain effect.
    afterRenderEffect({
      write: () => {
        const svg = this.lienzo().nativeElement;
        svg.replaceChildren();
        const defs = el(svg, 'defs');
        gradientesDeNaves(defs, this.id);
        const i = this.indice();
        const equipo = this.equipo() ?? equipoDeLaTripulacion()[i] ?? {};
        dibujarNave(el(svg, 'g'), i, defs, this.id, equipo).pose.style.cursor = '';
      },
    });
  }
}
