import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChildren,
} from '@angular/core';
import { MUESTRAS, type Construido } from '../../libs/lo-construido';
import { RADIO } from '../base/base-escena';
import { dibujarSobreElDisco } from './dibujo-suelo';
import { TAU } from './pincel';
import { punto, type Vista } from './vista';
import { pedazosDe, yaConstruido, type Pedazo } from './ya-construido';

/** More pixels than this per unit are not seen, and each piece is a picture in the video memory. */
const PIXELES_TOPE = 2;
/** Each piece goes a little over the next one: cut at the same line, the seam showed. */
const SE_PISAN = 0.6;

/** One picture of a piece of the ring: its size on the screen, and how many pixels it has. */
interface Lamina extends Pedazo {
  readonly angulo: number;
  /** In its own pixels, whole: stretched by half of one, it did not match the piece beside it. */
  readonly ancho: number;
  readonly largo: number;
  readonly mover: string;
}

/**
 * What was built on the base by hand (ADR 0048), where it is only looked at: over the plain disc of the
 * still drawing and of the flight. Its (0, 0) is the center of the planet, and whoever shows it turns
 * it. Each piece is painted once and is a layer of its own, so flying around it costs no painting.
 */
@Component({
  selector: 'app-lo-construido',
  template: `
    @for (l of laminas(); track l.a) {
      <canvas
        #lienzo
        [style.width.px]="l.ancho / densidad()"
        [style.height.px]="l.largo / densidad()"
        [style.transform]="l.mover"
      ></canvas>
    }
  `,
  styles: `
    :host {
      position: absolute;
      left: 0;
      top: 0;
      width: 0;
      height: 0;
    }
    canvas {
      position: absolute;
      left: 0;
      top: 0;
      max-width: none;
      transform-origin: 0 0;
      will-change: transform;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class LoConstruidoComponent {
  readonly construido = input.required<Construido>();
  /** How green the base is, from 0 to 1. */
  readonly verde = input.required<number>();
  /** The pixels a unit of the base's drawing takes on the screen. */
  readonly escala = input.required<number>();
  /** Only what is this many degrees from the top, to each side: the rest is never seen from there. */
  readonly alcance = input(180);
  /** One piece on each frame, from the top down: all at once, a phone stops. */
  readonly dePoco = input(false);

  private readonly loQueHay = computed(() => yaConstruido(this.construido(), this.verde()));
  /** The pixels of the picture for each one of the screen. */
  protected readonly densidad = computed(() =>
    Math.min(devicePixelRatio || 1, PIXELES_TOPE / this.escala()),
  );
  protected readonly laminas = computed(() => {
    const u = this.escala();
    const k = this.densidad();
    return pedazosDe(this.loQueHay())
      .map((p): Lamina => {
        const c = (p.a + p.b) / 2;
        const media = Math.sin((((p.b - p.a) / 2 + 1) / MUESTRAS) * TAU);
        const ancho = Math.ceil(2 * media * (RADIO + p.alto) * u * k);
        const alto = p.alto + p.hondo + (RADIO - p.hondo) * (1 - Math.cos(Math.asin(media)));
        const angulo = (((c / MUESTRAS) * 360 + 540) % 360) - 180;
        return {
          ...p,
          angulo,
          ancho,
          largo: Math.ceil(alto * u * k),
          mover: `rotate(${angulo}deg) translate(${-ancho / k / 2}px, ${-(RADIO + p.alto) * u}px)`,
        };
      })
      .filter((l) => Math.abs(l.angulo) <= this.alcance())
      .sort((x, y) => Math.abs(x.angulo) - Math.abs(y.angulo));
  });
  private readonly lienzos = viewChildren<ElementRef<HTMLCanvasElement>>('lienzo');
  private cuadro = 0;

  constructor() {
    afterRenderEffect({
      write: () => {
        const laminas = this.laminas();
        const lienzos = this.lienzos();
        cancelAnimationFrame(this.cuadro);
        const pintar = (k: number): void => {
          if (k >= laminas.length) return;
          this.pintar(lienzos[k].nativeElement, laminas[k]);
          if (this.dePoco()) this.cuadro = requestAnimationFrame(() => pintar(k + 1));
          else pintar(k + 1);
        };
        pintar(0);
      },
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.cuadro));
  }

  private pintar(lienzo: HTMLCanvasElement, l: Lamina): void {
    const s = this.escala() * this.densidad();
    lienzo.width = l.ancho;
    lienzo.height = l.largo;
    const ctx = lienzo.getContext('2d');
    if (!ctx) return;
    const v: Vista = {
      cx: l.ancho / 2,
      cy: (RADIO + l.alto) * s,
      s,
      giro: (-l.angulo * TAU) / 360,
    };
    // What crosses to the next piece is painted in both, and each one shows its part.
    ctx.beginPath();
    for (const [i, h] of [
      [l.a - SE_PISAN, -RADIO / 2],
      [l.a - SE_PISAN, l.alto * 1.1],
      [l.b + SE_PISAN, l.alto * 1.1],
      [l.b + SE_PISAN, -RADIO / 2],
    ])
      ctx.lineTo(...punto(v, i, h));
    ctx.clip();
    dibujarSobreElDisco(ctx, v, this.loQueHay(), { a: l.a - 1, b: l.b + 1 });
  }
}
