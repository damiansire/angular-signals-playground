import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Her little stool, standing on 0,0 in units of the planet: the same on the ground and in her hand
 * when she takes it a few steps back.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appBanquito]',
  template: `
    <svg:path
      d="M-24 -26L-33 10M24 -26L33 10"
      stroke="#85553a"
      stroke-width="9"
      stroke-linecap="round"
    />
    <svg:path d="M0 -24V7" stroke="#6b4632" stroke-width="8" stroke-linecap="round" />
    <svg:path d="M-42 -32H42Q44 -20 34 -19H-34Q-44 -20 -42 -32Z" fill="#b17f58" />
    <svg:ellipse cy="-32" rx="42" ry="7" fill="#dba463" />
    <svg:path
      d="M-24 -33Q0 -37 24 -33"
      stroke="#f0c68f"
      stroke-width="2.5"
      stroke-linecap="round"
      fill="none"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BanquitoComponent {}
