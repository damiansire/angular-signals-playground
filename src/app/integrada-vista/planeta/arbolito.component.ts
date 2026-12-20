import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FocoComponent } from './foco.component';
import type { Foco } from './navidad-dibujo';

const FOCOS: readonly Foco[] = [
  { x: -18, y: 62, giro: 8, color: '#ff5a4f', turno: 0 },
  { x: 16, y: 72, giro: -6, color: '#7cc4ff', turno: 1 },
  { x: -40, y: 122, giro: 8, color: '#ffd46a', turno: 1 },
  { x: 2, y: 138, giro: 0, color: '#ff9fcf', turno: 0 },
  { x: 42, y: 128, giro: -8, color: '#8fe08a', turno: 1 },
  { x: -56, y: 196, giro: 8, color: '#7cc4ff', turno: 0 },
  { x: -10, y: 212, giro: 0, color: '#ff5a4f', turno: 1 },
  { x: 40, y: 206, giro: -6, color: '#ffd46a', turno: 0 },
];

/** Her Christmas tree, from the foot of the idea that crowns it (`ventana-con-lluvia`). */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appArbolito]',
  imports: [FocoComponent],
  template: `
    <svg:path
      d="M0 150C40 190 76 226 112 284Q84 300 58 288Q30 306 0 292Q-30 306 -58 288Q-84 300 -112 284C-76 226 -40 190 0 150Z"
      fill="#23694a"
    />
    <svg:path
      d="M0 70C30 112 56 146 88 192Q64 208 44 196Q22 212 0 200Q-22 212 -44 196Q-64 208 -88 192C-56 146 -30 112 0 70Z"
      fill="#2f7d58"
    />
    <svg:path
      d="M0 0C20 40 38 68 60 104Q44 118 30 108Q14 122 0 110Q-14 122 -30 108Q-44 118 -60 104C-38 68 -20 40 0 0Z"
      fill="#3c9268"
    />
    <svg:path
      d="M0 0C-20 40 -38 68 -60 104Q-52 111 -44 111C-34 76 -18 40 0 0ZM0 110C-20 140 -56 150 -88 192Q-78 200 -66 201C-48 168 -18 150 0 110Z"
      fill="#62b06c"
      opacity=".55"
    />
    <svg:path
      d="M-34 64Q4 88 44 78M-60 142Q0 176 66 152M-84 236Q-6 268 88 238"
      fill="none"
      stroke="#ffd46a"
      stroke-width="5"
      stroke-linecap="round"
    />
    @for (f of focos; track $index) {
      <svg:g appFoco [foco]="f"></svg:g>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArbolitoComponent {
  protected readonly focos = FOCOS;
}
