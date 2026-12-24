import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** A weight with a value written on it, standing on (0, 0). */
@Component({
  // An SVG element can only be hosted by attribute.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[app-pesa]',
  template: `
    <svg:g stroke="#2b1b33" stroke-width="4" stroke-linejoin="round">
      <svg:circle cy="-101" r="14" fill="none" stroke-width="15" />
      <svg:circle cy="-101" r="14" fill="none" stroke="#c9d2e4" stroke-width="7" />
      <svg:path
        d="M-44 -86H44Q51 -86 53 -79L66 -8Q67 0 59 0H-59Q-67 0 -66 -8L-53 -79Q-51 -86 -44 -86Z"
        [attr.fill]="color()"
      />
      <svg:path
        d="M-38 -75H20"
        stroke="#fff"
        stroke-opacity="0.6"
        stroke-width="5"
        stroke-linecap="round"
      />
    </svg:g>
    <svg:text
      y="-24"
      text-anchor="middle"
      font-family="ui-monospace, Menlo, Consolas, monospace"
      font-weight="700"
      stroke="none"
      fill="#2b1b33"
      [attr.font-size]="rotulo().length > 1 ? 46 : 60"
    >
      {{ rotulo() }}
    </svg:text>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PesaComponent {
  readonly rotulo = input.required<string>();
  /** What is not the same value is not the same color either. */
  protected readonly color = computed(() => COLORES[this.rotulo()] ?? '#f2ab41');
}

const COLORES: Readonly<Record<string, string>> = { '9': '#ff8f7a', '5,1': '#ff8f7a' };
