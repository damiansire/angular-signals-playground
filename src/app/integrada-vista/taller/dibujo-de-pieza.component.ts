import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { dibujarPieza } from '../../components-draw/tripulacion/piezas-de-nave';
import { piezaDe, type IdDePieza, type Parte } from '../../libs/piezas';
import { el } from '../../libs/svg';

let instancias = 0;

/** The frame of each part, around the point its pieces are drawn from. */
const CUADROS: Readonly<Record<Parte, string>> = {
  estela: '-156 -24 96 48',
  calco: '-16 -15.5 32 29',
  antena: '-19 -19 38 38',
};

/** One piece off the ship, as it looks on the workshop's shelf. */
@Component({
  selector: 'app-dibujo-de-pieza',
  template: `<svg #lienzo [attr.viewBox]="cuadro()" aria-hidden="true" focusable="false"></svg>`,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DibujoDePiezaComponent {
  readonly pieza = input.required<IdDePieza>();
  protected readonly cuadro = computed(() => CUADROS[piezaDe(this.pieza())?.parte ?? 'calco']);
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');
  private readonly id = `dp${++instancias}`;

  constructor() {
    afterRenderEffect({
      write: () => {
        const svg = this.lienzo().nativeElement;
        svg.replaceChildren();
        dibujarPieza(el(svg, 'g'), this.pieza(), el(svg, 'defs'), this.id);
      },
    });
  }
}
