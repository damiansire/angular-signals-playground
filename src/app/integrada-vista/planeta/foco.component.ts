import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Foco } from './navidad-dibujo';

/** A Christmas light hanging from its cable. The two groups take turns, in steps: one redraw each. */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appFoco]',
  template: `
    <svg:circle
      class="foco__brillo"
      [class.foco__brillo--segundo]="foco().turno"
      cy="13"
      r="27"
      [attr.fill]="foco().color"
    />
    <svg:path d="M-4.5 -3H4.5V5H-4.5Z" fill="#3d4a44" />
    <svg:path d="M0 27C-10 18 -10 5 0 4C10 5 10 18 0 27Z" [attr.fill]="foco().color" />
    <svg:path
      d="M-4 10Q-5 14 -3 18"
      stroke="#fff"
      stroke-width="2.6"
      stroke-linecap="round"
      fill="none"
    />
  `,
  styles: `
    .foco__brillo {
      /* Not its whole opacity: animated, each light took a layer of its own, and there are a hundred. */
      fill-opacity: 0.3;
      animation: foco-turno 2.4s steps(1) infinite;
    }
    .foco__brillo--segundo {
      animation-delay: -1.2s;
    }
    @keyframes foco-turno {
      50% {
        fill-opacity: 0.08;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .foco__brillo {
        animation: none;
      }
    }
  `,
  host: {
    '[attr.transform]':
      "'translate(' + foco().x + ' ' + foco().y + ') rotate(' + foco().giro + ') scale(' + (foco().escala ?? 1) + ')'",
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FocoComponent {
  readonly foco = input.required<Foco>();
}
