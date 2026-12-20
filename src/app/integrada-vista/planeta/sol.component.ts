import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The sun of Angie's little planet, with its crown. As wide as its box. */
@Component({
  selector: 'app-sol',
  template: `
    <svg viewBox="-150 -150 300 300">
      <defs>
        <radialGradient id="pl-sol" cx="42%" cy="38%" r="70%">
          <stop offset="0" stop-color="#fffbe6" />
          <stop offset=".38" stop-color="#ffe07a" />
          <stop offset=".78" stop-color="#ffb23c" />
          <stop offset="1" stop-color="#f59a28" />
        </radialGradient>
        <radialGradient id="pl-corona">
          <stop offset=".3" stop-color="#ffdf8a" stop-opacity=".7" />
          <stop offset="1" stop-color="#ffd46a" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle r="150" fill="url(#pl-corona)" />
      @for (giro of rayos; track giro) {
        <path
          [attr.transform]="'rotate(' + giro + ')'"
          d="M-9 -56Q0 -61 9 -56L3 -96Q0 -101 -3 -96Z"
          fill="#ffc24d"
        />
      }
      <circle r="48" fill="url(#pl-sol)" />
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
      width: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SolComponent {
  protected readonly rayos = Array.from({ length: 12 }, (_, i) => i * 30);
}
