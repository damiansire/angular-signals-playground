import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { azar } from '../../libs/azar';
import { SISTEMA_ESTABLECIDO, startOf } from '../../libs/manipulable-challenge';
import { sinMovimiento } from '../../libs/muelle';
import { el } from '../../libs/svg';
import { tramosDeFrase } from '../../libs/tramos-de-frase';
import { corridaCon, operadorEn, pistaDe } from '../ayuda-del-hueco';
import type { HuecoDelPrologo, Operador } from '../operadores-del-prologo';
import { SALIDA_VUELO_MS, abrirNave, type NaveAbierta } from './nave-abierta';
import { planoPara, type Plano } from './plano';

/** The flame grows and the pilot celebrates before the camera goes back to the story. */
const FESTEJO_MS = 1100;
/** What the camera takes to go back: the dissolves in the CSS are timed to it. */
const SALIDA_MS = SALIDA_VUELO_MS;

/**
 * One gap of the prologue's operators minigame, played inside the ship that asks for it: choose the
 * piece that goes in the pipe and see what reaches the engine (`nave-abierta.ts`).
 *
 * Es componente aparte para cargarse diferida: el dibujo y su CSS no los necesita nadie en el primer
 * segundo. It keeps no encapsulation because the scene is drawn node by node, and Angular's scoped
 * styles only reach what comes from a template; every class starts with `na-`.
 */
@Component({
  selector: 'app-hoja-del-hueco',
  templateUrl: './hoja-del-hueco.component.html',
  styleUrl: './hoja-del-hueco.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'prologo__operadores',
    tabindex: '-1',
    role: 'region',
    'aria-labelledby': 'prologo-hueco',
    '[class.na-sale]': 'saliendo()',
    '[class.na-tapa]': 'adentro() && !saliendo()',
    '[class.na-titulo]': 'conTitulo()',
  },
})
export class HojaDelHuecoComponent {
  protected readonly textos = {
    pasoDe: (paso: number, total: number, encargo: string) =>
      $localize`${paso}:paso: de ${total}:total:. ${encargo}:encargo:`,
  };
  readonly hueco = input.required<HuecoDelPrologo>();
  readonly paso = input.required<number>();
  readonly total = input.required<number>();
  readonly saltar = output<void>();

  /** The operator in the pipe. It opens with the wrong one the anomaly left there. */
  private readonly puesto = linkedSignal<Operador>(() =>
    operadorEn(this.hueco(), startOf(this.hueco().sistema)),
  );
  /**
   * What the other ship says, only about runs the player made: the opening one shows its failure
   * under the captain's order, which is what has to be read first.
   */
  protected readonly pista = signal<string | null>(null);
  protected readonly saliendo = signal(false);
  /** The camera got there: nothing of the story's scene is in sight, so it is not painted. */
  protected readonly adentro = signal(false);
  /** The captain's order goes up as a title only where the plan leaves the top free (wide screens). */
  protected readonly conTitulo = signal(false);

  protected readonly encargo = computed(() => this.hueco().encargo.replaceAll('`', ''));
  protected readonly tramos = tramosDeFrase;
  /** La clave de color de cada nave, la misma que usa la caja de diálogo. */
  protected readonly claveDeNave = ['cap', 'naveA', 'naveB'] as const;

  private readonly host: HTMLElement = inject(ElementRef).nativeElement;
  private readonly escena = viewChild.required<ElementRef<SVGSVGElement>>('escena');
  private readonly cielo = viewChild.required<ElementRef<SVGSVGElement>>('cielo');
  private nave: NaveAbierta | null = null;
  private plano: Plano | null = null;
  /** The right piece ran: what is left is the celebration, and no other piece goes in. */
  private resuelto = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    const vigia = new ResizeObserver(() => this.reacomodar());
    afterNextRender(() => {
      // El foco va a la hoja: con teclado, la orden se atiende sin buscarla.
      this.host.focus({ preventScroll: true });
      this.abrir();
      void this.nave?.entrar(this.enLaHistoria()).then((llego) => {
        this.adentro.set(true);
        if (llego) void this.correr();
      });
      vigia.observe(this.host);
    });
    inject(DestroyRef).onDestroy(() => {
      vigia.disconnect();
      if (this.timer) clearTimeout(this.timer);
      this.nave?.soltar();
    });
  }

  /**
   * Skipping is leaving with the ship as it is: the story goes on just the same (ADR 0002). Its
   * button lives in the game's bar: placed by hand from here, it landed on whichever one the bar
   * had grown since, and "full screen" skipped the gap.
   */
  irse(): void {
    if (this.saliendo() || this.resuelto) return;
    this.retirar();
    this.luego(() => this.saltar.emit(), sinMovimiento() ? 0 : SALIDA_MS);
  }

  private abrir(): void {
    const { width, height } = this.host.getBoundingClientRect();
    this.plano = planoPara(width, height);
    this.conTitulo.set(!this.plano.arriba);
    this.nave?.soltar();
    this.nave = abrirNave(
      this.escena().nativeElement,
      this.hueco(),
      this.plano,
      this.puesto(),
      (operador) => this.elegir(operador),
    );
    this.estrellar(width, height);
  }

  /** Turning the phone changes the plan, not the game: the same piece stays in and runs again. */
  private reacomodar(): void {
    const { width, height } = this.host.getBoundingClientRect();
    if (width === 0 || this.saliendo() || planoPara(width, height) === this.plano) return;
    this.abrir();
    this.nave?.quedarse();
    void this.correr();
  }

  private elegir(operador: Operador): void {
    if (this.saliendo() || this.resuelto) return;
    this.puesto.set(operador);
    this.pista.set(null);
    void this.correr({ deQuienJuega: true });
  }

  private async correr({ deQuienJuega = false } = {}): Promise<void> {
    const hueco = this.hueco();
    const corrida = corridaCon(hueco, this.puesto());
    if (!(await this.nave?.correr(this.puesto(), corrida))) return;
    if (corrida.salud !== 'healthy') {
      if (deQuienJuega) this.pista.set(pistaDe(hueco, corrida));
      return;
    }
    this.resuelto = true;
    this.luego(() => {
      this.retirar();
      // The prologue listens for it, as for any other challenge: the ship fires its operator.
      this.host.dispatchEvent(new CustomEvent(SISTEMA_ESTABLECIDO, { bubbles: true }));
    }, FESTEJO_MS);
  }

  private retirar(): void {
    this.saliendo.set(true);
    this.pista.set(null);
    this.nave?.salir(this.enLaHistoria());
  }

  /** The ship as the prologue draws it: the camera starts there and goes back there. */
  private enLaHistoria(): SVGGraphicsElement | null {
    return (
      this.host
        .closest('.prologo')
        ?.querySelector<SVGGraphicsElement>(
          `.prologo__escena [data-nave="${this.hueco().nave}"]`,
        ) ?? null
    );
  }

  /** The same sky every time, scattered: a repeated tile of stars is seen as a grid. */
  private estrellar(ancho: number, alto: number): void {
    const svg = this.cielo().nativeElement;
    svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
    svg.replaceChildren();
    const cuantas = Math.min(320, Math.round((ancho * alto) / 11000));
    for (let i = 0; i < cuantas; i++)
      el(svg, 'circle', {
        cx: (azar(i * 4 + 1) * ancho).toFixed(1),
        cy: (azar(i * 4 + 2) * alto).toFixed(1),
        r: (0.5 + azar(i * 4 + 3) ** 4 * 1.7).toFixed(2),
        fill: i % 5 ? '#e9e2ff' : '#ffd9b0',
        opacity: (0.25 + azar(i * 4 + 4) * 0.6).toFixed(2),
      });
  }

  private luego(fn: () => void, ms: number): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(fn, ms);
  }
}
