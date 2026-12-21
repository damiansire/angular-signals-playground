import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  untracked,
} from '@angular/core';
import { sinMovimiento } from '../../libs/muelle';
import { MonedaComponent } from './moneda.component';

/** What was earned waits for the screen to have settled, and then goes in one coin at a time. */
const ANTES_DE_CONTAR_MS = 700;
const ENTRE_MONEDAS_MS = 110;

/**
 * The balance, counted in front of the player: the coins of a chapter are not shown when they are
 * earned (silence on solving, ADR 0002) but all together when it closes (ADR 0039).
 */
@Component({
  selector: 'app-contador-de-monedas',
  imports: [MonedaComponent],
  template: `
    <span class="contador" [attr.title]="rotulo()">
      @for (golpe of [visto()]; track golpe) {
        <app-moneda class="contador__moneda" [class.contador__moneda--entra]="contando()" />
      }
      <span aria-hidden="true">{{ visto() }}</span>
      <span class="sr-only">{{ rotulo() }}</span>
    </span>
  `,
  styles: `
    .contador {
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    @media (prefers-reduced-motion: no-preference) {
      .contador__moneda--entra {
        animation: contador-entra 0.22s cubic-bezier(0.34, 1.8, 0.64, 1);
      }
    }
    @keyframes contador-entra {
      from {
        translate: 0 -0.5em;
        scale: 1.25 0.8;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContadorDeMonedasComponent {
  readonly valor = input.required<number>();
  /** The balance last seen on screen: the count starts there. */
  readonly desde = input<number>();

  protected readonly visto = signal(0);
  protected readonly contando = signal(false);
  protected readonly rotulo = computed(() =>
    this.valor() === 1 ? $localize`1 moneda` : $localize`${this.valor()}:cuantas: monedas`,
  );
  private empezo = false;

  constructor() {
    effect((onCleanup) => {
      const meta = this.valor();
      if (!this.empezo) {
        this.empezo = true;
        this.visto.set(untracked(this.desde) ?? meta);
      }
      const sube = meta > untracked(this.visto);
      if (sinMovimiento() || !sube) {
        // Spending is the player's own doing: the balance answers at once.
        this.contando.set(false);
        this.visto.set(meta);
        return;
      }
      let reloj: ReturnType<typeof setTimeout>;
      const sumar = (): void => {
        this.contando.set(true);
        this.visto.update((v) => v + 1);
        if (this.visto() < meta) reloj = setTimeout(sumar, ENTRE_MONEDAS_MS);
      };
      reloj = setTimeout(sumar, ANTES_DE_CONTAR_MS);
      onCleanup(() => clearTimeout(reloj));
    });
  }
}
