import { ChangeDetectionStrategy, Component } from '@angular/core';

/** A cloud in the sky of Angie's little planet. As wide as its box. */
@Component({
  selector: 'app-nube',
  template: `
    <svg viewBox="0 0 240 90">
      <path
        d="M34 84C2 84 0 46 32 42C34 14 78 6 92 28C108 -2 162 2 166 36C204 26 236 50 220 72C216 80 208 84 198 84Z"
        fill="#fff"
      />
      <path
        d="M34 84C12 84 4 68 12 56C40 74 190 78 222 64C222 78 210 84 198 84Z"
        fill="#cfe3e4"
        opacity=".7"
      />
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
export class NubeComponent {}
