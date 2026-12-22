import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { EstadoDeParte } from './tesoreria.component';

/**
 * The market, the building of chapter 2: a computed. Nobody writes on its board: the price of the
 * next trip is there, and the lamp says whether the treasury covers it. Its three parts are the three
 * challenges: the stall, the signpost of the two routes (dynamic dependencies) and the board, which
 * keeps its answer until the treasury changes. Stands on (0, 0).
 */
@Component({
  // An SVG element can only be hosted by attribute.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[app-mercado]',
  template: `
    <svg:g class="obra__parte" [class]="estado(0)">
      <svg:path d="M-96 6V-150H-86V6ZM86 6V-150H96V6Z" fill="#85553a" />
      <svg:rect x="-58" y="-92" width="34" height="36" rx="5" fill="#f2604f" />
      <svg:path d="M-34 -92V-102H-26V-92M-50 -84L-32 -66M-32 -84L-50 -66" />
      <svg:rect x="14" y="-96" width="42" height="40" rx="4" fill="#e3a765" />
      <svg:path d="M14 -76H56M35 -96V-56" />
      <svg:rect x="-106" y="-58" width="212" height="66" rx="8" fill="#c98d4f" />
      <svg:path d="M-104 -36H104M-104 -14H104" stroke-width="2" stroke-opacity="0.45" />
      <svg:path
        d="M-100 -182H100L116 -146Q97 -126 78 -146Q58 -126 39 -146Q19 -126 0 -146Q-19 -126 -39 -146Q-58 -126 -78 -146Q-97 -126 -116 -146Z"
        fill="#fbf8ef"
      />
      <svg:path
        d="M-67 -182H-33L-39 -146Q-58 -126 -78 -146ZM0 -182H33L39 -146Q19 -126 0 -146ZM67 -182H100L116 -146Q97 -126 78 -146Z"
        fill="#4fb39b"
        stroke-width="2"
      />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(1)">
      <svg:path d="M134 8V-122H143V8Z" fill="#85553a" />
      <svg:path d="M166 -122H122L108 -109L122 -96H166Z" fill="#ffd58c" />
      <svg:path d="M112 -86H156L170 -73L156 -60H112Z" fill="#cbbcf2" />
      <svg:text class="obra__valor" x="142" y="-109" font-size="19">A</svg:text>
      <svg:text class="obra__valor" x="136" y="-73" font-size="19">B</svg:text>
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(2)">
      <svg:path d="M-46 -182V-196H-38V-182ZM38 -182V-196H46V-182Z" fill="#85553a" />
      <svg:rect x="-64" y="-250" width="128" height="56" rx="12" fill="#2b2433" />
      <svg:circle cx="-36" cy="-222" r="15" fill="#f5b942" />
      <svg:path class="obra__llamada" d="M-39 -229Q-43 -222 -39 -215M-33 -229Q-29 -222 -33 -215" />
      @if (estados()[2] === 'en-pie') {
        <svg:text class="obra__valor obra__valor--claro" x="1" y="-222" font-size="32">
          {{ precio() }}
        </svg:text>
      }
      <svg:circle class="obra__luz" [class.obra__luz--si]="alcanza()" cx="38" cy="-222" r="12" />
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MercadoComponent {
  readonly estados = input.required<readonly EstadoDeParte[]>();
  readonly precio = input.required<number>();
  readonly alcanza = input.required<boolean>();

  protected estado(parte: number): string {
    return `obra__parte--${this.estados()[parte]}`;
  }
}
