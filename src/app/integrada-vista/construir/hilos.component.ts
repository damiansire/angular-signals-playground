import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  viewChildren,
} from '@angular/core';

/** What the hand writes and what comes out of it. */
export type Nodo =
  | 'terreno'
  | 'camino'
  | 'casas'
  | 'semillas'
  | 'agua'
  | 'puentes'
  | 'pilotes'
  | 'plantas'
  | 'saldo';
export type Valores = Readonly<Record<Nodo, unknown>>;

/** What each computed of the planet reads. */
const LECTURAS: Partial<Record<Nodo, readonly Nodo[]>> = {
  saldo: ['terreno', 'camino', 'casas', 'semillas'],
  agua: ['terreno'],
  puentes: ['camino', 'agua'],
  pilotes: ['casas', 'terreno'],
  plantas: ['semillas', 'terreno', 'agua', 'casas', 'camino'],
};
const NOMBRES: Readonly<Record<Nodo, string>> = {
  terreno: $localize`terreno`,
  camino: $localize`camino`,
  casas: $localize`casas`,
  semillas: $localize`semillas`,
  agua: $localize`agua`,
  puentes: $localize`puentes`,
  pilotes: $localize`pilotes`,
  plantas: $localize`plantas`,
  saldo: $localize`saldo`,
};
const LUGARES: Readonly<Record<Nodo, readonly [number, number]>> = {
  saldo: [142, 16],
  terreno: [38, 66],
  camino: [108, 66],
  casas: [174, 66],
  semillas: [246, 66],
  agua: [38, 116],
  puentes: [108, 166],
  pilotes: [174, 166],
  plantas: [246, 166],
};
const MEDIO_ALTO = 11;
const ENCENDIDO_MS = 650;

/** Down for what appears by itself, and up for the balance, that reads the same signals. */
function trazo([x0, y0]: readonly [number, number], [x1, y1]: readonly [number, number]): string {
  const s = Math.sign(y1 - y0);
  const m = (y0 + y1) / 2;
  return `M${x0} ${y0 + MEDIO_ALTO * s}C${x0} ${m + MEDIO_ALTO * s} ${x1} ${m - 7 * s} ${x1} ${y1 - MEDIO_ALTO * s}`;
}

/**
 * The planet as what it is, a graph of signals. A node lights up only when its value changed, so a
 * lake lights the bridge and leaves alone what does not read the ground.
 */
@Component({
  selector: 'app-hilos',
  template: `
    <p>{{ titulo }}</p>
    <svg viewBox="4 0 280 182" aria-hidden="true">
      @for (h of hilos; track $index) {
        <path #hilo [attr.d]="h.d" />
      }
      @for (n of nodos; track n.id) {
        <g #nodo [attr.transform]="'translate(' + n.x + ' ' + n.y + ')'">
          <rect
            [class.derivado]="n.derivado"
            [attr.x]="-n.ancho / 2"
            y="-11"
            [attr.width]="n.ancho"
            height="22"
            [attr.rx]="n.derivado ? 11 : 5"
          />
          <text y="4.4">{{ n.nombre }}</text>
        </g>
      }
    </svg>
    <p class="clave" aria-hidden="true">
      <i></i><code>signal()</code> <i class="derivado"></i><code>computed()</code>
    </p>
  `,
  styles: `
    :host {
      display: block;
      padding: 0.8em;
      border-radius: 1em;
      background: rgb(29 22 38 / 90%);
      color: #fff6e6;
    }
    p {
      margin: 0 0 0.5em;
      font-weight: 600;
    }
    svg {
      display: block;
      width: 100%;
    }
    path {
      fill: none;
      stroke: #8d7fa8;
      stroke-width: 1.6;
      stroke-dasharray: 1 5;
      stroke-linecap: round;
    }
    rect,
    i {
      fill: #ffcf8a;
      background: #ffcf8a;
    }
    .derivado {
      fill: #c9b6ff;
      background: #c9b6ff;
      border-radius: 1em;
    }
    text {
      fill: #1d1626;
      font:
        600 12.5px ui-monospace,
        'SFMono-Regular',
        Menlo,
        Consolas,
        monospace;
      text-anchor: middle;
    }
    .clave {
      display: flex;
      align-items: center;
      gap: 0.5em;
      margin: 0.7em 0 0;
      font-size: 0.85em;
      font-weight: 400;
    }
    i {
      width: 1.1em;
      height: 0.75em;
      border-radius: 0.2em;
    }
    i.derivado {
      margin-left: 0.7em;
      border-radius: 1em;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HilosComponent {
  readonly valores = input.required<Valores>();

  protected readonly titulo = $localize`Se enciende solo lo que cambió`;
  protected readonly nodos = (Object.keys(LUGARES) as Nodo[]).map((id) => ({
    id,
    nombre: NOMBRES[id],
    ancho: NOMBRES[id].length * 7.6 + 11,
    derivado: id in LECTURAS,
    x: LUGARES[id][0],
    y: LUGARES[id][1],
  }));
  protected readonly hilos = (Object.keys(LECTURAS) as Nodo[]).flatMap((a) =>
    (LECTURAS[a] ?? []).map((de) => ({ de, a, d: trazo(LUGARES[de], LUGARES[a]) })),
  );
  private readonly nodosPuestos = viewChildren<ElementRef<SVGGElement>>('nodo');
  private readonly hilosPuestos = viewChildren<ElementRef<SVGPathElement>>('hilo');
  private readonly luces = new Map<Element, Animation>();
  private antes: Valores | null = null;

  constructor() {
    effect(() => {
      const ahora = this.valores();
      const { antes } = this;
      this.antes = ahora;
      if (!antes) return;
      const cambio = (id: Nodo): boolean => ahora[id] !== antes[id];
      this.nodosPuestos().forEach(({ nativeElement: e }, k) => {
        if (cambio(this.nodos[k].id))
          this.encender(e.firstElementChild!, [
            { stroke: '#fff', strokeWidth: '3px' },
            { stroke: 'rgb(255 255 255 / 0%)', strokeWidth: '3px' },
          ]);
      });
      this.hilosPuestos().forEach(({ nativeElement: e }, k) => {
        const { de, a } = this.hilos[k];
        if (cambio(de) && cambio(a))
          this.encender(e, [
            { stroke: '#fff', strokeWidth: '2.8px' },
            { stroke: '#8d7fa8', strokeWidth: '1.6px' },
          ]);
      });
    });
  }

  /** While the hand goes on it stays lit: the same light starts over. */
  private encender(e: Element, cuadros: Keyframe[]): void {
    const ya = this.luces.get(e);
    if (ya) {
      ya.currentTime = 0;
      ya.play();
      return;
    }
    this.luces.set(e, e.animate(cuadros, { duration: ENCENDIDO_MS, easing: 'ease-in' }));
  }
}
