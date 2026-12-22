import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * The treasury, the building of chapter 1: a signal. Its seven parts are the seven challenges, in
 * the order of the pages: the plinth (variables), the box with the bell (what a signal is), the
 * straps (its types), the window (reading it), the hopper (`set`), the crank (`update`) and the
 * showcase with its lock (`asReadonly`). Stands on (0, 0).
 */
@Component({
  // An SVG element can only be hosted by attribute.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[app-tesoreria]',
  template: `
    <svg:g class="obra__parte" [class]="estado(0)">
      <svg:rect x="-98" y="-16" width="196" height="24" rx="6" fill="#c3ad82" />
      <svg:rect x="-82" y="-35" width="164" height="20" rx="5" fill="#dccaa2" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(1)">
      <svg:rect x="-66" y="-162" width="132" height="128" rx="24" fill="#f2ab41" />
      <svg:path class="obra__brillo" d="M-46 -146C-24 -153 20 -153 44 -146" />
      <svg:g class="obra__campana" [class.obra__campana--suena]="suena()">
        <svg:path d="M-36 -162V-170" />
        <svg:path d="M-52 -168C-52 -192 -20 -192 -20 -168L-15 -163H-57Z" fill="#ffe08a" />
      </svg:g>
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(2)">
      <svg:path d="M-56 -161H-44V-35H-56ZM44 -161H56V-35H44Z" fill="#a8602a" />
      <svg:g class="obra__clavos">
        @for (y of clavos; track y) {
          <svg:circle cx="-50" [attr.cy]="y" r="2.6" />
          <svg:circle cx="50" [attr.cy]="y" r="2.6" />
        }
      </svg:g>
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(3)">
      <svg:circle cx="0" cy="-94" r="38" fill="#fff8e6" />
    </svg:g>
    <svg:g [class]="claseDelSaldo()">
      <svg:text
        class="obra__valor"
        [class.obra__valor--claro]="!conFondo()"
        x="0"
        y="-94"
        [attr.font-size]="letra()"
      >
        {{ valor() }}
      </svg:text>
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(4)">
      <svg:path d="M-10 -194H58L44 -161H6Z" fill="#b9a6ea" />
      <svg:path d="M6 -184H42" stroke-width="5" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(5)">
      <svg:path class="obra__manivela" d="M68 -94H94V-126" />
      <svg:circle cx="68" cy="-94" r="9" fill="#8f7bd0" />
      <svg:circle cx="94" cy="-130" r="10" fill="#ff7d68" />
    </svg:g>
    <svg:g class="obra__parte" [class]="estado(6)">
      <svg:path d="M-120 6V-64H-112V6Z" fill="#85553a" />
      <svg:rect x="-150" y="-116" width="68" height="54" rx="12" fill="#dff3f0" />
      @if (enPie(6)) {
        <svg:text class="obra__valor" x="-116" y="-88" font-size="26">{{ valor() }}</svg:text>
      }
      <svg:circle cx="-84" cy="-116" r="13" fill="#fff8e6" />
      <svg:path d="M-88 -118V-121A4 4 0 0 1 -80 -121V-118" stroke-width="2.4" />
      <svg:rect x="-90" y="-118" width="12" height="9" rx="2" fill="#2b1b33" stroke="none" />
    </svg:g>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TesoreriaComponent {
  /** What each part shows: standing, skipped, or not there yet. */
  readonly estados = input.required<readonly EstadoDeParte[]>();
  readonly valor = input.required<number>();
  /** Finished: the bell rings once. */
  readonly suena = input(false);

  protected readonly clavos = [-150, -98, -46];
  protected readonly letra = computed(() => [44, 44, 40, 30][String(this.valor()).length] ?? 24);

  /** The box or its window: what the number is written on. */
  protected readonly conFondo = computed(() => this.enPie(1) || this.enPie(3));
  protected readonly claseDelSaldo = computed(() => {
    if (this.conFondo()) return 'obra__parte--en-pie';
    const vaALlegar = [1, 3].some((parte) => this.estados()[parte] === 'por-llegar');
    return vaALlegar ? 'obra__valor--por-llegar' : '';
  });

  protected estado(parte: number): string {
    return `obra__parte--${this.estados()[parte]}`;
  }
  protected enPie(parte: number): boolean {
    return this.estados()[parte] === 'en-pie';
  }
}

export type EstadoDeParte = 'en-pie' | 'falta' | 'por-llegar';
