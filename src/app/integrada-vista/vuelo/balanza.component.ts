import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { tokensDeCodigo } from '../../libs/resaltado-de-codigo';
import { BalizaComponent } from '../base/baliza.component';
import type { EstadoDeParte } from '../base/tesoreria.component';
import { literalDe, rotuloDe, type Balanza, type Valor } from './balanzas';
import { PesaComponent } from './pesa.component';

const EN_PIE: readonly EstadoDeParte[] = ['en-pie', 'en-pie', 'por-llegar'];
/** After the weight touches the pan: the scale answers, and then it is left with one weight again. */
const CONTESTA_MS = 260;
const QUEDA_UNA_MS = 1250;

/**
 * One scale of the way, on its piece of ground. The weight on the left is what its signal holds; the
 * one they bring goes on the right and is written with a real `set()`. The two beacons read that signal
 * with a real `effect()`: they flash when Angular tells them, and nobody else decides it.
 */
@Component({
  selector: 'app-balanza',
  imports: [BalizaComponent, PesaComponent],
  template: `
    <svg viewBox="-340 -300 680 560">
      <path
        class="isla"
        d="M-322 6C-300 -30 -130 -26 0 -26S300 -30 322 6C334 76 246 158 132 206C52 240 -52 240 -132 206C-246 158 -334 76 -322 6Z"
      />
      <path class="hilo" d="M-60 8Q-150 44 -236 10M60 8Q150 44 236 10" />
      @for (x of [-262, 262]; track x) {
        <g [attr.transform]="'translate(' + x + ' -12) scale(0.86)'">
          <g app-baliza [estados]="enPie" [lee]="valor()" />
        </g>
      }
      <g class="tinta">
        <path d="M-58 -14Q-54 -38 -10 -42V-226H10V-42Q54 -38 58 -14Z" fill="#a8743f" />
        <g #brazo class="brazo">
          <path d="M-138 -238H138V-222H-138Z" fill="#f2c27a" />
        </g>
        <g #izquierda class="plato">
          <path class="cuerdas" d="M-130 -228L-194 -62M-130 -228L-66 -62" />
          <g transform="translate(-130 -62)">
            <g #tiene><g app-pesa [rotulo]="queda()" /></g>
          </g>
          <path d="M-206 -62H-54Q-66 -34 -130 -34T-206 -62Z" fill="#dccaa2" />
        </g>
        <g #derecha class="plato">
          <path class="cuerdas" d="M130 -228L194 -62M130 -228L66 -62" />
          <g class="llega" [class.llega--esta]="puesta()" transform="translate(130 -62)">
            <g app-pesa [rotulo]="trae()" />
          </g>
          <path d="M206 -62H54Q66 -34 130 -34T206 -62Z" fill="#dccaa2" />
        </g>
        <circle cy="-230" r="35" fill="#fff8e6" />
        @if (signo(); as s) {
          <path class="signo" [class.signo--distinta]="s === 'distinta'" [attr.d]="signos[s]" />
        }
      </g>
    </svg>
    <div class="placa">
      <code>
        @for (t of codigo(); track $index) {
          <span [class]="'tk-' + t.tipo">{{ t.texto }}</span>
        }
      </code>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      left: calc(-340 * var(--u));
      top: calc(-300 * var(--u));
      width: calc(680 * var(--u));
    }
    svg {
      display: block;
      width: 100%;
      overflow: visible;
    }
    .isla {
      fill: var(--tierra);
      stroke: #3a342a;
      stroke-width: 4;
    }
    .hilo {
      fill: none;
      stroke: #6b4a2a;
      stroke-width: 7;
      stroke-linecap: round;
      stroke-dasharray: 0.1 16;
    }
    .tinta {
      stroke: #2b1b33;
      stroke-width: 4;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .cuerdas {
      fill: none;
      stroke: #efe3c8;
      stroke-width: 3;
    }
    .brazo {
      transform-origin: 0 -230px;
    }
    .llega {
      opacity: 0;
      transition: opacity 260ms ease-in;
    }
    .llega--esta {
      opacity: 1;
      transition: none;
    }
    .signo {
      fill: none;
      stroke-width: 7;
    }
    .signo--distinta {
      stroke: #d1432f;
    }
    /* Read from the ship: bigger than the plates of the base, that are read from the ground. */
    .placa {
      position: absolute;
      left: 50%;
      top: calc(326 * var(--u));
      translate: -50% 0;
      padding: 0.5em 0.8em;
      border-radius: 0.7em;
      background: #221d33;
      color: #cfc6e4;
      font:
        max(16.5px, 25 * var(--u)) / 1.4 ui-monospace,
        'SFMono-Regular',
        Menlo,
        Consolas,
        monospace;
    }
    .placa code {
      font: inherit;
      white-space: pre;
    }
    .placa .tk-llamada {
      color: #8fdcc7;
    }
    .placa .tk-nombre {
      color: #f0eaff;
    }
    .placa .tk-numero {
      color: #ffd873;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BalanzaComponent {
  readonly balanza = input.required<Balanza>();
  /** Its signal changed, and whoever reads it knows. */
  readonly avisa = output<void>();

  protected readonly enPie = EN_PIE;
  protected readonly signos = {
    igual: 'M-15 -237H15M-15 -223H15',
    distinta: 'M-15 -237H15M-15 -223H15M9 -248L-9 -212',
  } as const;

  /** Created once, with the `equal` of its scale: a signal does not change its mind later. */
  private readonly caja = computed(() => {
    const { inicial, equal } = this.balanza();
    return equal ? signal<Valor>(inicial(), { equal }) : signal<Valor>(inicial());
  });
  protected readonly valor = computed(() => this.caja()());

  /** What the pans show, that goes a little behind what the signal already has. */
  protected readonly queda = linkedSignal(() => rotuloDe(this.balanza().inicial()));
  protected readonly trae = signal('');
  protected readonly puesta = signal(false);
  protected readonly signo = signal<'igual' | 'distinta' | null>(null);
  protected readonly codigo = computed(() => {
    const v = literalDe(this.valor());
    const { id } = this.balanza();
    if (id === 'numeros') return tokensDeCodigo($localize`valor = signal(${v}:valor:)`);
    if (id === 'copias') return tokensDeCodigo($localize`lugar = signal(\n  ${v}:valor:\n)`);
    return tokensDeCodigo($localize`lugar = signal(\n  ${v}:valor:,\n  { equal: mismoLugar }\n)`);
  });

  private readonly brazo = viewChild.required<ElementRef<SVGGElement>>('brazo');
  private readonly izquierda = viewChild.required<ElementRef<SVGGElement>>('izquierda');
  private readonly derecha = viewChild.required<ElementRef<SVGGElement>>('derecha');
  private readonly tiene = viewChild.required<ElementRef<SVGGElement>>('tiene');
  private readonly timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    let primera = true;
    effect(() => {
      this.caja()();
      if (primera) primera = false;
      else untracked(() => this.avisa.emit());
    });
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  /** The weight they brought is on the pan. Says whether the signal takes it for the same value. */
  poner(nuevo: Valor): boolean {
    const caja = this.caja();
    const antes = caja();
    const igual = (this.balanza().equal ?? Object.is)(antes, nuevo);
    this.timers.splice(0).forEach(clearTimeout);
    this.trae.set(rotuloDe(nuevo));
    this.puesta.set(true);
    this.signo.set(null);
    this.inclinar(igual ? [0, 5, -3, 1, 0] : [0, 13, 9, 11, 10.5, 10.5, 0], igual ? 700 : 1500);
    this.timers.push(
      setTimeout(() => {
        this.signo.set(igual ? 'igual' : 'distinta');
        caja.set(nuevo);
      }, CONTESTA_MS),
      setTimeout(() => {
        this.puesta.set(false);
        if (igual) return;
        this.queda.set(rotuloDe(nuevo));
        this.tiene().nativeElement.animate(
          { scale: [0.6, 1.12, 1] },
          { duration: 320, easing: 'ease-out' },
        );
      }, QUEDA_UNA_MS),
    );
    return igual;
  }

  /** The pans hang straight while the beam leans. */
  private inclinar(grados: readonly number[], duration: number): void {
    const como = { duration, easing: 'ease-in-out' };
    const baja = grados.map((g) => 130 * Math.sin((g * Math.PI) / 180));
    this.brazo().nativeElement.animate({ rotate: grados.map((g) => `${g}deg`) }, como);
    this.derecha().nativeElement.animate({ translate: baja.map((y) => `0 ${y}px`) }, como);
    this.izquierda().nativeElement.animate({ translate: baja.map((y) => `0 ${-y}px`) }, como);
  }
}
