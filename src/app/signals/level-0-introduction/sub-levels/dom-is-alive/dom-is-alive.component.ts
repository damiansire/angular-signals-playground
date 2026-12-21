import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  INITIAL_DOM,
  SELECTOR_INICIAL,
  SELECTOR_SANO,
  VALOR,
  type Caja,
  type Corrida,
  type Hilo,
  correr,
  siguienteSelector,
  trazoDelHilo,
} from './dom-is-alive.data';
import { PaginaDelManualComponent } from '../../manual/pagina-del-manual.component';
import { EscenaVivoComponent, PANTALLA_VIVO } from '../../manual/escena-vivo.component';
import { HUECO, partes } from '../../../../libs/textos';

/**
 * Law 2 in one piece: the ship's screen has the line that changes a node, the tree with the nodes,
 * and what they draw. A thread goes from the selector to the node it points at. Trying it is running
 * the line: it points at the title, so 'activo' lands there and the lamp stays off. Fixing it is
 * pointing at the node of the lamp and running it again.
 */
@Component({
  selector: 'app-dom-is-alive',
  templateUrl: './dom-is-alive.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PaginaDelManualComponent, EscenaVivoComponent],
  styleUrls: ['./dom-is-alive.component.css', '../../manual/portada.css'],
})
export class DomIsAliveComponent {
  protected readonly textos = {
    elSelectorEligeQueNodoCambia: $localize`El selector elige qué nodo cambia.`,
    contador: $localize`Contador`,
    corre: $localize`Corre.`,
    apuntaA: partes($localize`Apunta a ${HUECO}:selector:.`),
    laLineaQueCambiaUnNodo: $localize`La línea que cambia un nodo`,
    cambiarElSelector: (selector: string) => $localize`Cambiar el selector: ${selector}:selector:`,
    correr: $localize`correr`,
    losNodosTocaUnoParaApuntarle: $localize`Los nodos: toca uno para apuntarle`,
  };

  protected readonly pantallaVivo = PANTALLA_VIVO;
  protected readonly valor = VALOR;
  protected readonly selectorSano = SELECTOR_SANO;
  protected readonly selector = signal<string>(SELECTOR_INICIAL);
  protected readonly corrida = signal<(Corrida & { readonly n: number }) | null>(null);
  /** The last run whose value already reached its node: until then, nothing has changed. */
  private readonly llegada = signal(0);
  /** A run already landed in the wrong node: the fixing step turns on. */
  private readonly vioElBug = signal(false);

  protected readonly cuenta = computed(() => this.corrida()?.n ?? 0);
  private readonly enCamino = computed(() => this.cuenta() !== this.llegada());
  /** The nodes as they are right now: a new run loads the page again. */
  protected readonly nodos = computed(() => {
    const corrida = this.corrida();
    const dom = corrida && !this.enCamino() ? corrida.dom : INITIAL_DOM;
    return dom.map((n) => ({ ...n, apuntado: n.selector === this.selector() }));
  });
  protected readonly apuntaBien = computed(() => this.selector() === SELECTOR_SANO);
  protected readonly sano = computed(
    () => !this.enCamino() && this.corrida()?.destino === 'status',
  );
  protected readonly paso = computed<1 | 2>(() => (this.vioElBug() ? 2 : 1));

  /**
   * The hand says the same as the steps: run, the right node, and run again. The button carries the
   * run count, so each run is a different touch.
   */
  protected readonly guia = computed(() => {
    // With the value on its way there is nothing to touch. A selector without a box hides the hand
    // and keeps "Muéstrame": taking it away made the bubble jump halfway.
    if (this.enCamino()) return '[data-guia="en-camino"]';
    if (this.sano()) return null;
    if (this.vioElBug() && !this.apuntaBien()) return '[data-nodo="status"]';
    return `.dia-correr[data-cuenta="${this.cuenta()}"]`;
  });

  protected readonly hilo = signal<Hilo | null>(null);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private observador: ResizeObserver | null = null;

  constructor() {
    effect(() => {
      this.selector();
      afterNextRender(() => this.tenderElHilo(), { injector: this.injector });
    });
    inject(DestroyRef).onDestroy(() => this.observador?.disconnect());
  }

  /** "Leer": the demo enters, and from then on the thread follows its size. */
  protected alAbrir(): void {
    afterNextRender(
      () => {
        const marco = this.host.querySelector('.dia');
        if (!marco) return;
        this.observador = new ResizeObserver(() => this.tenderElHilo());
        this.observador.observe(marco);
      },
      { injector: this.injector },
    );
  }

  protected apuntar(selector: string): void {
    this.selector.set(selector);
  }

  protected cambiarSelector(): void {
    this.selector.update(siguienteSelector);
  }

  protected correrCodigo(): void {
    this.corrida.update((antes) => ({ ...correr(this.selector()), n: (antes?.n ?? 0) + 1 }));
  }

  /** The value of run `n` reached its node: now the tree and the steps tell it. */
  protected alLlegar(n: number): void {
    const corrida = this.corrida();
    if (corrida?.n !== n) return;
    this.llegada.set(n);
    if (corrida.destino !== 'status') this.vioElBug.set(true);
  }

  /**
   * Measures the layout and not the screen: the columns enter growing, and with
   * `getBoundingClientRect` the thread stayed where they were halfway.
   */
  private tenderElHilo(): void {
    const marco = this.host.querySelector<HTMLElement>('.dia');
    const codigo = marco?.querySelector<HTMLElement>('.dia-codigo');
    const linea = codigo?.querySelector<HTMLElement>('.dia-linea--selector');
    const arbol = marco?.querySelector<HTMLElement>('.dia-arbol');
    const nodo = marco?.querySelector<HTMLElement>('.dia-nodo--apuntado');
    if (!marco || !codigo || !linea || !arbol || !nodo) return;
    const caja = (e: HTMLElement): Caja => {
      let x = 0;
      let y = 0;
      for (let p: Element | null = e; p instanceof HTMLElement && p !== marco; p = p.offsetParent) {
        x += p.offsetLeft;
        y += p.offsetTop;
      }
      return { x, y, ancho: e.offsetWidth, alto: e.offsetHeight };
    };
    const { x, ancho } = caja(codigo);
    this.hilo.set(trazoDelHilo(caja(linea), x + ancho, caja(arbol), caja(nodo)));
  }
}
