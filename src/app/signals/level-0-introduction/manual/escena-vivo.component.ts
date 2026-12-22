import { ChangeDetectionStrategy, Component, computed, effect, input, output } from '@angular/core';
import { gsap } from 'gsap';
import { CIELO_DEL_ESCENARIO, EscenaDelManual } from './escena-del-manual';
import { el } from '../../../libs/svg';
import { PALETA } from './nave-del-manual';
import { INITIAL_DOM, VALOR, type Corrida } from '../sub-levels/dom-is-alive/dom-is-alive.data';

/** One run of the line. `n` grows with each one, even when it repeats. */
export type CorridaVivo = Corrida & { readonly n: number };

interface Widget {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde va el valor, y de qué tamaño. */
  readonly tx: number;
  readonly ty: number;
  readonly letra: number;
}

/** Cada nodo de la demo es un instrumento de la pantalla de la nave, rotulado con su selector. */
const WIDGETS: Record<string, Widget> = {
  title: { x: 224, y: 36, ancho: 154, alto: 46, tx: 301, ty: 72, letra: 16 },
  count: { x: 224, y: 90, ancho: 72, alto: 106, tx: 260, ty: 166, letra: 42 },
  status: { x: 304, y: 90, ancho: 74, alto: 106, tx: 341, ty: 184, letra: 13 },
};
const LAMPARA = { x: 341, y: 136 };
const MONO = "'JetBrains Mono', Consolas, monospace";
const BORDE = '#5b4a96';
const AVISO = '#ff7676';
/** Lo que ocupa una ficha con este texto, en letra de 12. */
const anchoDeFicha = (texto: string): number => texto.length * 7.3 + 14;

/** What the screen draws: the three instruments. */
export const PANTALLA_VIVO = '214 27 174 178';

/**
 * Plate of law 2, the stage of its page: the ship's screen (`render`, next to the code and the tree)
 * shows the three nodes as instruments. Running the line sends its value along the thread to the
 * node it points at; the node changes, and from there a pulse reaches its instrument. In the wrong
 * one, the instrument gets a red border and the ship worries.
 */
@Component({
  selector: 'app-escena-vivo',
  template: `<svg
      class="esc"
      [attr.viewBox]="cielo"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      [attr.aria-label]="descripcion()"
    ></svg>
    <svg class="esc-nave" viewBox="-125 -62 214 116" aria-hidden="true">
      <g data-nave></g>
    </svg>`,
  styleUrl: './escena.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscenaVivoComponent extends EscenaDelManual {
  /**
   * The thread from the selector to its node: the value travels along it. As `Element`, for the same
   * reason as `render`.
   */
  readonly hilo = input<Element | null>(null);
  readonly corrida = input<CorridaVivo | null>(null);
  readonly sano = input(false);
  /** The value of run `n` reached its node. */
  readonly llego = output<number>();

  protected readonly semilla = 23;
  protected readonly cielo = CIELO_DEL_ESCENARIO;
  protected readonly descripcion = computed(() => {
    const nodos = (this.corrida()?.dom ?? INITIAL_DOM).map((n) => `${n.selector} ${n.text}`);
    return $localize`Pantalla de la nave: ${nodos.join(', ')}:nodos:`;
  });

  private textos = new Map<string, SVGTextElement>();
  private cajas = new Map<string, SVGGElement>();
  private marcos = new Map<string, SVGRectElement>();
  private lampara: SVGCircleElement | null = null;
  private capa: SVGGElement | null = null;
  private vista = 0;
  private recorrido: gsap.core.Timeline | null = null;

  constructor() {
    super();
    effect(() => {
      const corrida = this.corrida();
      if (!this.lista || !corrida || corrida.n === this.vista) return;
      this.vista = corrida.n;
      this.reaccion(() => this.correr(corrida));
    });
    effect(() => {
      if (this.sano() && this.lista) this.reaccion(() => this.festejar());
    });
  }

  protected armar(render: SVGSVGElement): void {
    const pantalla = el(render, 'g');
    for (const [id, w] of Object.entries(WIDGETS)) {
      const g = el(pantalla, 'g');
      const marco = el(g, 'rect', {
        x: w.x,
        y: w.y,
        width: w.ancho,
        height: w.alto,
        rx: 8,
        fill: '#2f2556',
        stroke: BORDE,
        'stroke-width': 1.2,
      });
      // El rótulo es el selector con que el código lo busca: así se lee a quién va cada ficha.
      const rotulo = el(g, 'text', {
        x: w.x + 8,
        y: w.y + 15,
        'font-family': MONO,
        'font-size': 12,
        'font-weight': 700,
        fill: '#b9aee0',
      });
      rotulo.textContent = INITIAL_DOM.find((n) => n.id === id)?.selector ?? id;
      const t = el(g, 'text', {
        x: w.tx,
        y: w.ty,
        'text-anchor': 'middle',
        'font-family':
          id === 'count'
            ? "'JetBrains Mono', Consolas, monospace"
            : 'var(--font-display, system-ui, sans-serif)',
        'font-weight': id === 'count' ? 400 : 700,
        'font-size': w.letra,
        fill: id === 'title' ? PALETA.luz : '#f2ecff',
      });
      gsap.set(g, { svgOrigin: `${w.x + w.ancho / 2} ${w.y + w.alto / 2}` });
      this.textos.set(id, t);
      this.cajas.set(id, g);
      this.marcos.set(id, marco);
    }
    // La lámpara del estado: apagada en gris, prendida en verde.
    this.lampara = el(pantalla, 'circle', {
      cx: LAMPARA.x,
      cy: LAMPARA.y,
      r: 15,
      fill: '#4a4166',
      stroke: PALETA.tinta,
      'stroke-width': 2,
    });
    el(pantalla, 'path', {
      d: `M${LAMPARA.x - 8} ${LAMPARA.y - 7}c3 -4 9 -5 13 -2`,
      fill: 'none',
      stroke: '#fff',
      'stroke-opacity': 0.55,
      'stroke-width': 2.4,
      'stroke-linecap': 'round',
    });
    // Above the instruments and without clipping: the value comes from the code, outside the screen.
    this.capa = el(render, 'g', { 'pointer-events': 'none' });
    for (const n of INITIAL_DOM) this.pintar(n.id, n.text, true);
  }

  private pintar(id: string, texto: string, ya = false): void {
    const t = this.textos.get(id);
    if (t) {
      t.textContent = texto;
      // A word in the instrument of the number: at the size of a digit it did not fit.
      if (id === 'count') t.setAttribute('font-size', texto.length > 2 ? '19' : '42');
    }
    if (id === 'status' && this.lampara) {
      gsap.to(this.lampara, {
        attr: { fill: texto === VALOR ? '#5fd39a' : '#4a4166' },
        duration: this.quieta || ya ? 0 : 0.2,
        overwrite: true,
      });
    }
  }

  /** Red around what changed without being asked to: the value landed in the wrong node. */
  private marcar(equivocado: string | null): void {
    for (const [id, marco] of this.marcos) {
      marco.setAttribute('stroke', id === equivocado ? AVISO : BORDE);
      marco.setAttribute('stroke-width', id === equivocado ? '2.6' : '1.2');
    }
  }

  private correr(corrida: CorridaVivo): void {
    this.recorrido?.progress(1).kill();
    this.capa?.replaceChildren();
    // The page loads again: what the previous run left is gone.
    this.marcar(null);
    for (const n of INITIAL_DOM) this.pintar(n.id, n.text);
    const { destino } = corrida;
    const bien = destino === 'status';
    const mostrar = () => {
      for (const n of corrida.dom) this.pintar(n.id, n.text);
      this.marcar(bien ? null : destino);
      this.nave?.animo(bien ? 'contenta' : 'preocupada');
    };
    const nodo = destino ? this.nodoDelArbol(destino) : null;
    const widget = destino ? WIDGETS[destino] : undefined;
    const caja = destino ? this.cajas.get(destino) : undefined;
    if (this.quieta || !this.capa || !nodo || !widget || !caja) {
      mostrar();
      this.llego.emit(corrida.n);
      return;
    }
    this.nave?.animo('atenta');
    const fin = { x: widget.x + widget.ancho / 2, y: widget.y + widget.alto / 2 };
    const ficha = this.ficha(`'${VALOR}'`);
    const pulso = el(this.capa, 'circle', { r: 6, fill: PALETA.luz, opacity: 0 });
    this.recorrido = gsap
      .timeline()
      .to(ficha, { opacity: 1, scale: 1, duration: 0.15 })
      .add(this.porElHilo(ficha), '<')
      .to(ficha, { scale: 0.4, opacity: 0, duration: 0.12 })
      .add(() => {
        ficha.remove();
        this.llego.emit(corrida.n);
        this.mirarLaPantalla(fin.x, fin.y);
        gsap.set(pulso, { ...this.centroDe(nodo), opacity: 1 });
      })
      .fromTo(nodo, { scale: 0.84 }, { scale: 1, duration: 0.36, ease: 'back.out(3)' })
      .to(pulso, { x: fin.x, y: fin.y, duration: 0.38, ease: 'power2.in' }, '<0.12')
      .add(() => {
        pulso.remove();
        mostrar();
        this.ping(fin.x, fin.y, Math.min(widget.ancho, widget.alto) / 2);
        this.nave?.empujar(bien ? 30 : -30, 2);
      })
      .fromTo(caja, { scale: 0.86 }, { scale: 1, duration: 0.32, ease: 'back.out(2.6)' });
  }

  /** The node in the tree of the page, next to the screen. */
  private nodoDelArbol(id: string): HTMLElement | null {
    return this.render().parentElement?.querySelector(`[data-nodo="${id}"]`) ?? null;
  }

  /** A point of the window in the drawing of the screen. */
  private aLaPantalla(punto: DOMPoint): { x: number; y: number } {
    const render = this.render();
    const m = render instanceof SVGSVGElement ? render.getScreenCTM() : null;
    const { x, y } = m ? punto.matrixTransform(m.inverse()) : punto;
    return { x, y };
  }

  private centroDe(e: Element): { x: number; y: number } {
    const c = e.getBoundingClientRect();
    return this.aLaPantalla(new DOMPoint(c.left + c.width / 2, c.top + c.height / 2));
  }

  /** From the selector to the node, along the thread the page laid. */
  private porElHilo(ficha: SVGGElement): gsap.core.Tween {
    const trazo = this.hilo();
    const hilo = trazo instanceof SVGPathElement ? trazo : null;
    const p = { t: 0 };
    const mover = () => {
      // Measured each time: the page lays the thread on its own frame, and on a loaded machine the
      // run can start first. An empty path throws, and the value never reached its node.
      const largo = hilo?.getTotalLength() ?? 0;
      const m = hilo?.getScreenCTM();
      if (hilo && m && largo > 0) {
        const punto = hilo.getPointAtLength(p.t * largo).matrixTransform(m);
        gsap.set(ficha, this.aLaPantalla(punto));
      }
    };
    mover();
    return gsap.to(p, { t: 1, duration: 0.75, ease: 'power1.inOut', onUpdate: mover });
  }

  /** What the line writes, in a pill. */
  private ficha(valor: string): SVGGElement {
    const g = el(this.capa!, 'g');
    const ancho = anchoDeFicha(valor);
    el(g, 'rect', {
      x: -ancho / 2,
      y: -10,
      width: ancho,
      height: 20,
      rx: 10,
      fill: PALETA.tinta,
      stroke: PALETA.luz,
      'stroke-width': 1.2,
    });
    const texto = el(g, 'text', {
      y: 4.3,
      'text-anchor': 'middle',
      'font-family': MONO,
      'font-size': 12,
      'font-weight': 700,
      fill: PALETA.luz,
    });
    texto.textContent = valor;
    gsap.set(g, { opacity: 0, scale: 0.6 });
    return g;
  }

  /** The ring stays inside its instrument: growing further, it crossed the other two. */
  private ping(x: number, y: number, radio: number): void {
    if (!this.capa) return;
    const anillo = el(this.capa, 'circle', {
      cx: x,
      cy: y,
      r: 8,
      fill: 'none',
      stroke: PALETA.luz,
      'stroke-width': 3,
    });
    gsap.to(anillo, {
      attr: { r: radio },
      opacity: 0,
      duration: 0.5,
      ease: 'power2.out',
      onComplete: () => anillo.remove(),
    });
  }

  /** Once the lamp is on, not while the pulse is still on its way to it. */
  private festejar(): void {
    gsap.delayedCall(this.quieta ? 0 : 0.8, () => {
      this.nave?.animo('contenta');
      this.nave?.saltito(18);
      this.chispasDeLaNave();
    });
  }
}
