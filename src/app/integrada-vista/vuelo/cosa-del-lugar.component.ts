import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Cosa } from './lugares';
import { PesaComponent } from './pesa.component';

/** Where the eyes of each stranded ship are: they sleep until somebody comes. */
const OJOS: Partial<Record<Cosa, readonly (readonly [number, number])[]>> = {
  platillo: [
    [-14, -88],
    [6, -88],
  ],
  capsula: [
    [-76, -56],
    [-56, -56],
  ],
  cohete: [
    [-10, -82],
    [9, -82],
  ],
};

/**
 * One thing of the planets they arrive at, standing on (0, 0). In the ink and the colors of the
 * buildings of the base, for both worlds to be the same one.
 */
@Component({
  // An SVG element can only be hosted by attribute.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[app-cosa]',
  imports: [PesaComponent],
  template: `
    <svg:g
      stroke="#2b1b33"
      [attr.stroke-width]="deLejos() ? 8 : 3.4"
      stroke-linejoin="round"
      stroke-linecap="round"
    >
      @switch (cual()) {
        @case ('platillo') {
          <svg:g transform="rotate(-5)">
            <svg:path d="M-52 -26L-66 8M54 -26L66 12" stroke-width="13" />
            <svg:path d="M-52 -26L-66 8M54 -26L66 12" stroke="#cbbcf2" stroke-width="6.5" />
            <svg:path d="M-44 -62C-44 -122 36 -122 36 -62Z" fill="#cfeee6" />
            <svg:path
              d="M-30 -86C-26 -98 -18 -104 -8 -106"
              fill="none"
              stroke="#fff"
              stroke-width="5"
            />
            <svg:path
              d="M-96 -42C-96 -60 -58 -70 0 -70S96 -60 96 -42C96 -24 54 -12 0 -12S-96 -24 -96 -42Z"
              fill="#5fae9f"
            />
            <svg:path
              d="M96 -42C96 -24 54 -12 0 -12S-96 -24 -96 -42C-78 -32 -40 -27 0 -27S78 -32 96 -42Z"
              fill="#2b1b33"
              fill-opacity="0.2"
              stroke="none"
            />
            @for (x of [-62, -22, 22, 62]; track x) {
              <svg:circle
                [attr.cx]="x"
                [attr.cy]="-44 - (x < 0 ? x : -x) / 14"
                r="7"
                [attr.fill]="luz()"
              />
            }
            <svg:path d="M58 -66Q62 -86 78 -88" fill="none" stroke-width="8" />
            <svg:path d="M58 -66Q62 -86 78 -88" fill="none" stroke="#cbbcf2" stroke-width="3.4" />
            <svg:circle cx="80" cy="-89" r="6" [attr.fill]="luz()" />
          </svg:g>
        }
        @case ('capsula') {
          <svg:path d="M66 -62L98 -100L104 -52Z" fill="#6473bd" />
          <svg:path d="M90 -50L112 -56V-6L90 -12Z" fill="#4a3d58" />
          <svg:path
            d="M-62 -68H60C82 -68 95 -52 95 -31S82 8 60 8H-62C-88 8 -102 -10 -102 -30S-88 -68 -62 -68Z"
            fill="#93a2e6"
          />
          <svg:path d="M-22 -68H-6V8H-22Z" fill="#fff8e6" stroke-width="2.6" />
          <svg:path
            d="M95 -31C95 -10 82 8 60 8H-62C-88 8 -102 -10 -102 -30C-94 -16 -82 -12 -62 -12H60C80 -12 90 -18 95 -31Z"
            fill="#2b1b33"
            fill-opacity="0.18"
            stroke="none"
          />
          <svg:path d="M0 -56H48" stroke="#fff" stroke-opacity="0.6" stroke-width="5" />
          <svg:circle cx="18" cy="-32" r="9" [attr.fill]="luz()" />
          <svg:circle cx="46" cy="-32" r="9" [attr.fill]="luz()" />
          <svg:g transform="rotate(-9 70 -14)">
            <svg:rect
              x="54"
              y="-24"
              width="30"
              height="21"
              rx="3"
              fill="#c9d2d0"
              stroke-width="2.6"
            />
            <svg:path d="M60 -18H60.1M78 -18H78.1M60 -9H60.1M78 -9H78.1" stroke-width="4" />
          </svg:g>
          <svg:ellipse cx="-66" cy="-55" rx="33" ry="21" fill="#cfeee6" />
        }
        @case ('cohete') {
          <svg:g transform="rotate(9)">
            <svg:path d="M-32 -34L-60 12L-24 2ZM32 -34L58 6L24 2Z" fill="#c2564b" />
            <svg:path d="M0 -164C35 -134 43 -86 35 0H-35C-43 -86 -35 -134 0 -164Z" fill="#f3c65b" />
            <svg:path
              d="M0 -164C17 -149 27 -132 32 -114H-32C-27 -132 -17 -149 0 -164Z"
              fill="#e8604f"
            />
            <svg:path
              d="M-22 -104C-27 -76 -27 -44 -25 -14"
              fill="none"
              stroke="#fff"
              stroke-opacity="0.6"
              stroke-width="5"
            />
            <svg:circle cy="-82" r="25" fill="#cfeee6" />
            <svg:circle cy="-34" r="9" [attr.fill]="luz()" />
          </svg:g>
        }
        @case ('combustible') {
          <svg:path d="M-34 10V-34H-20V10ZM52 10V-34H66V10Z" fill="#85553a" />
          <svg:rect x="-58" y="-104" width="150" height="74" rx="37" fill="#f2604f" />
          <svg:path d="M6 -104H26V-30H6Z" fill="#fff8e6" stroke-width="2.6" />
          <svg:path
            d="M92 -67C92 -46 76 -30 55 -30H-21C-42 -30 -58 -46 -58 -67C-52 -52 -40 -46 -21 -46H55C74 -46 86 -52 92 -67Z"
            fill="#2b1b33"
            fill-opacity="0.18"
            stroke="none"
          />
          <svg:path d="M-30 -90H-4" stroke="#fff" stroke-opacity="0.65" stroke-width="5" />
          <svg:circle cx="56" cy="-67" r="16" fill="#fff8e6" />
          <svg:path d="M56 -67L64 -75" />
          <svg:g transform="translate(-80 8)">
            <svg:path d="M4 -48V-58H14V-48" fill="none" />
            <svg:rect x="-22" y="-48" width="44" height="50" rx="6" fill="#f2604f" />
            <svg:path d="M-11 -36L11 -12M11 -36L-11 -12" />
          </svg:g>
        }
        @case ('rama') {
          <svg:path [attr.d]="rama" fill="none" stroke-width="27" />
          <svg:path [attr.d]="rama" fill="none" stroke="#ff7f72" stroke-width="20" />
          <svg:path
            [attr.d]="rama"
            fill="none"
            stroke="#ffa99b"
            stroke-width="5"
            transform="translate(-4 0)"
          />
          @for (p of puntas; track $index) {
            <svg:circle [attr.cx]="p[0]" [attr.cy]="p[1]" r="6" [attr.fill]="luz()" stroke="none" />
          }
        }
        @case ('abanico') {
          <svg:path d="M-7 10L-5 -16H5L7 10Z" fill="#c9762c" />
          <svg:path
            d="M0 -12C-52 -14 -88 -52 -74 -88C-70 -106 -52 -104 -44 -110C-38 -126 -18 -122 -8 -130C6 -138 20 -126 32 -124C48 -122 52 -106 62 -100C82 -86 74 -22 0 -12Z"
            fill="#f5ae52"
          />
          <svg:path
            d="M0 -14C-20 -34 -46 -56 -60 -84M0 -14C-12 -46 -24 -78 -32 -106M0 -14C0 -50 2 -84 4 -118M0 -14C14 -46 28 -76 36 -106M0 -14C22 -36 44 -58 58 -84"
            fill="none"
            stroke="#b9671f"
          />
        }
        @case ('tubos') {
          @for (t of tubos; track t.x) {
            <svg:path
              [attr.d]="'M' + (t.x - 14) + ' 10V' + -t.alto + 'H' + (t.x + 14) + 'V10Z'"
              [attr.fill]="t.color"
            />
            <svg:ellipse [attr.cx]="t.x" [attr.cy]="-t.alto" rx="16" ry="7" fill="#7c3b78" />
            <svg:ellipse
              [attr.cx]="t.x"
              [attr.cy]="-t.alto + 1"
              rx="8"
              ry="3"
              [attr.fill]="luz()"
              stroke="none"
            />
          }
        }
        @case ('baliza') {
          <svg:path d="M-30 10L-20 -22H20L30 10Z" fill="#4a3d58" />
          <svg:path d="M-21 -22V-44A21 21 0 0 1 21 -44V-22Z" fill="#ff5a4a" />
          <svg:path
            d="M-11 -46A12 12 0 0 1 -2 -56"
            fill="none"
            stroke="#fff"
            stroke-opacity="0.7"
          />
          <svg:circle cx="4" cy="-40" r="7" [attr.fill]="luz()" stroke-width="2.6" />
        }
        @case ('pesas') {
          <svg:path d="M-104 10V-8H104V10Z" fill="#a8743f" />
          @for (x of [-52, 52]; track x) {
            <svg:g [attr.transform]="'translate(' + x + ' -8) scale(0.74)'">
              <svg:g app-pesa rotulo="7" />
            </svg:g>
          }
        }
        @case ('cartel') {
          <svg:path d="M-7 10V-70H7V10Z" fill="#85553a" />
          <svg:rect x="-56" y="-124" width="112" height="58" rx="10" fill="#fff8e6" />
          <svg:path
            d="M-32 -78C-44 -92 -46 -98 -46 -102A14 14 0 0 1 -18 -102C-18 -98 -20 -92 -32 -78Z"
            [attr.fill]="prendida() ? '#ffb43d' : '#b9b0c4'"
          />
          <svg:text
            x="18"
            y="-83"
            text-anchor="middle"
            font-family="ui-monospace, Menlo, Consolas, monospace"
            font-weight="700"
            font-size="33"
            fill="#2b1b33"
            stroke="none"
          >
            3,4
          </svg:text>
        }
        @case ('helados') {
          @for (x of [-38, 38]; track x) {
            <svg:g [attr.transform]="'translate(' + x + ' 0)'">
              <svg:path d="M-27 -74H27L4 6Q0 12 -4 6Z" fill="#e8b36a" />
              <svg:path
                d="M-17 -46L12 -30M-10 -20L22 -52M16 -46L-12 -30"
                stroke="#b9762c"
                stroke-width="3"
              />
              <svg:path
                d="M-34 -72C-42 -104 -24 -130 0 -130S42 -104 34 -72C28 -62 20 -74 12 -66S-4 -58 -10 -68S-28 -62 -34 -72Z"
                fill="#7a4a33"
              />
              <svg:path d="M-18 -104A20 20 0 0 1 -2 -118" fill="none" stroke="#c99a7d" />
              <svg:circle cy="-138" r="10" fill="#e8604f" />
            </svg:g>
          }
        }
      }
      @for (o of ojos(); track $index) {
        <svg:g [attr.transform]="giroDeLosOjos()" stroke-width="2.4">
          @if (prendida()) {
            <svg:ellipse [attr.cx]="o[0]" [attr.cy]="o[1]" rx="7" ry="8.4" fill="#fffaf2" />
            <svg:circle
              [attr.cx]="o[0] + mira()"
              [attr.cy]="o[1]"
              r="3.6"
              fill="#2b1b33"
              stroke="none"
            />
          } @else {
            <svg:path [attr.d]="'M' + (o[0] - 6) + ' ' + o[1] + 'q6 6 12 0'" fill="none" />
          }
        </svg:g>
      }
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CosaDelLugarComponent {
  readonly cual = input.required<Cosa>();
  /** For the little drawing of a planet far away: its ink has to be seen from there. */
  readonly deLejos = input(false);
  /** Awake, with its lights on. */
  readonly prendida = input(false);
  /** To which side they land, for the stranded ones to look there. */
  readonly pista = input<-1 | 1>(1);

  protected readonly luz = computed(() => (this.prendida() ? '#ffd27a' : '#b9b0c4'));
  protected readonly ojos = computed(() => OJOS[this.cual()] ?? []);
  protected readonly mira = computed(() => this.pista() * 2.4);
  protected readonly giroDeLosOjos = computed(() => {
    const giro = { platillo: -5, cohete: 9 }[this.cual() as string];
    return giro ? `rotate(${giro})` : null;
  });

  protected readonly rama =
    'M0 8V-44M0 -18C-30 -26 -46 -44 -44 -78M-41 -52C-58 -56 -66 -66 -66 -84M0 -44C-2 -70 8 -90 4 -122M4 -62C30 -66 44 -80 46 -104';
  protected readonly puntas = [
    [-44, -80],
    [-66, -86],
    [4, -124],
    [46, -106],
  ] as const;
  protected readonly tubos = [
    { x: -44, alto: 58, color: '#d98ac6' },
    { x: 44, alto: 48, color: '#d98ac6' },
    { x: -15, alto: 104, color: '#e79fd3' },
    { x: 16, alto: 80, color: '#e79fd3' },
  ] as const;
}
