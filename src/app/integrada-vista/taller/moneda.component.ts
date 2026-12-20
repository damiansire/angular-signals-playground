import { ChangeDetectionStrategy, Component } from '@angular/core';

/** The journey's coin: it carries the `()` of reading a signal. Always next to its number. */
@Component({
  selector: 'app-moneda',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="13" r="10" fill="#8a4f1d" />
      <circle cx="12" cy="11.4" r="10" fill="#f5b942" stroke="#4b2a14" stroke-width="1.4" />
      <circle cx="12" cy="11.4" r="7.3" fill="#ffd873" />
      <path
        d="M10.2 7.2Q7.2 11.4 10.2 15.6M13.8 7.2Q16.8 11.4 13.8 15.6"
        fill="none"
        stroke="#8a4f1d"
        stroke-width="1.9"
        stroke-linecap="round"
      />
      <path
        d="M4.6 8.4Q6.6 4 11 3.2"
        fill="none"
        stroke="#fff6dc"
        stroke-width="1.5"
        stroke-linecap="round"
      />
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      width: 1.25em;
      height: 1.25em;
      vertical-align: -0.28em;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonedaComponent {}
