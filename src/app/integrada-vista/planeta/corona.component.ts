import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FocoComponent } from './foco.component';
import { BAYAS, FOCOS_DE_LA_CORONA, RAMAS } from './navidad-dibujo';

/** The frame of her round window is the wreath: fir all around it, lights, berries and a bow. */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appCorona]',
  imports: [FocoComponent],
  template: `
    @for (r of ramas; track $index) {
      <svg:path
        [attr.transform]="
          'rotate(' +
          r.giro +
          ') translate(0 ' +
          r.alto +
          ') rotate(' +
          r.abre +
          ') scale(' +
          r.escala +
          ')'
        "
        d="M-30 0C-20 -5 -14 -15 -12 -22C-5 -17 -3 -10 -2 -5C4 -12 10 -18 16 -20C16 -12 13 -7 10 -3C20 -5 28 -4 36 0C28 4 20 5 10 4C13 8 16 13 16 20C10 18 4 12 -2 6C-3 11 -5 17 -12 22C-14 15 -20 5 -30 0Z"
        [attr.fill]="tonos[r.tono]"
      />
    }
    @if (nevada()) {
      <svg:g class="corona__nieve">
        <!-- What falls stays on the upper half. -->
        <svg:path
          d="M-316 -196C-292 -262 -226 -334 -128 -366C-60 -388 60 -388 128 -366C226 -334 292 -262 316 -196C300 -184 288 -206 276 -222C262 -214 250 -232 242 -250C226 -244 212 -262 202 -278C184 -274 170 -296 152 -306C134 -300 122 -322 98 -328C70 -322 40 -344 0 -342C-40 -344 -70 -322 -98 -328C-122 -322 -134 -300 -152 -306C-170 -296 -184 -274 -202 -278C-212 -262 -226 -244 -242 -250C-250 -232 -262 -214 -276 -222C-288 -206 -300 -184 -316 -196Z"
          fill="#f7fbff"
        />
        <svg:path
          d="M-316 -196C-300 -184 -288 -206 -276 -222C-262 -214 -250 -232 -242 -250C-226 -244 -212 -262 -202 -278C-184 -274 -170 -296 -152 -306C-134 -300 -122 -322 -98 -328C-70 -322 -40 -344 0 -342C40 -344 70 -322 98 -328C122 -322 134 -300 152 -306C170 -296 184 -274 202 -278C212 -262 226 -244 242 -250C250 -232 262 -214 276 -222C288 -206 300 -184 316 -196"
          fill="none"
          stroke="#c5d6e8"
          stroke-width="6"
          stroke-linecap="round"
        />
      </svg:g>
    }
    @for (b of bayas; track $index) {
      <svg:g [attr.transform]="'translate(' + b.x + ' ' + b.y + ')'">
        <svg:path
          d="M-8 -5h0M8 -4h0M0 8h0"
          stroke="#c21830"
          stroke-width="15"
          stroke-linecap="round"
        />
        <svg:path
          d="M-11 -8h0M5 -7h0M-3 5h0"
          stroke="#ff9a94"
          stroke-width="5"
          stroke-linecap="round"
        />
      </svg:g>
    }
    @for (f of focos; track $index) {
      <svg:g appFoco [foco]="f"></svg:g>
    }
    <!-- The bow, on top of everything. -->
    <svg:g transform="translate(0 -354)">
      <svg:path d="M-8 6L-50 74L-28 68L-18 88L6 14ZM8 6L50 74L28 68L18 88L-6 14Z" fill="#b01226" />
      <svg:path
        d="M0 0C-30 -46 -84 -50 -92 -22C-98 2 -92 26 -76 30C-50 34 -22 18 0 4Z"
        fill="#d3202c"
      />
      <svg:path d="M0 0C30 -46 84 -50 92 -22C98 2 92 26 76 30C50 34 22 18 0 4Z" fill="#d3202c" />
      <svg:path
        d="M-8 0C-32 -24 -64 -32 -72 -16C-76 0 -70 12 -60 14C-42 16 -22 10 -8 4ZM8 0C32 -24 64 -32 72 -16C76 0 70 12 60 14C42 16 22 10 8 4Z"
        fill="#8c0c1d"
      />
      <svg:path
        d="M-86 -20C-80 -38 -52 -38 -30 -22M34 -24C54 -38 78 -36 84 -22"
        fill="none"
        stroke="#ff7a70"
        stroke-width="5"
        stroke-linecap="round"
      />
      <svg:rect x="-17" y="-16" width="34" height="36" rx="11" fill="#e8343a" />
    </svg:g>
  `,
  styles: `
    .corona__nieve {
      animation: corona-cuaja 1.8s ease-out backwards;
    }
    @keyframes corona-cuaja {
      from {
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .corona__nieve {
        animation: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoronaComponent {
  /** It has been snowing on it. */
  readonly nevada = input(false);
  protected readonly ramas = RAMAS;
  protected readonly bayas = BAYAS;
  protected readonly focos = FOCOS_DE_LA_CORONA;
  protected readonly tonos = ['#2f7d58', '#23694a', '#4f9d5d'];
}
