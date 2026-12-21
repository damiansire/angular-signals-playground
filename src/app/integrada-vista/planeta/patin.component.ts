import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * One of her ice skates, under one foot and in her own units: a cuff over the shoe, two posts and the
 * blade, curled up at the toe. `lado` is the foot.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appPatin]',
  template: `
    <svg:g [attr.transform]="lado() === 'l' ? null : 'translate(185 0)'">
      <svg:path d="M418 884H494V900H418Z" fill="#fffaf0" />
      <svg:path d="M418 900H494" stroke="#d3202c" stroke-width="6" />
      <svg:path
        d="M436 920V946M478 920V946"
        stroke="#8a97a8"
        stroke-width="10"
        stroke-linecap="round"
      />
      <svg:path
        d="M404 946H500Q512 946 512 936"
        fill="none"
        stroke="#cfd8e3"
        stroke-width="10"
        stroke-linecap="round"
      />
      <svg:path d="M410 943H496" stroke="#f4f8fb" stroke-width="3" stroke-linecap="round" />
    </svg:g>
  `,
  host: { class: 'patin' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PatinComponent {
  readonly lado = input.required<'l' | 'r'>();
}
