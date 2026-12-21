import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { MascotaVivaComponent } from '../../../components-draw/mascota-viva/mascota-viva.component';
import {
  crearDibujo,
  dibujarArca,
  dibujarCieloDeAfuera,
  dibujarFlotaDeAtras,
} from '../../lore-inicial/lore-dibujo';

/**
 * Epilogue · The fleet. The ark of the lore, the same drawing (`dibujarArca`), heavy and too big for
 * the frame: a huge manual nobody opens floats tied to its deck, and the bridge keeps its doors shut.
 * The crew comes home with signals and, instead of convincing anyone, asks what weighs on them.
 *
 * The kid who waved from a porthole in the lore answers from that same porthole. It is redrawn here,
 * on top of the ark's, so the scene can light it: on "Empecemos por la tuya." that window is the
 * first of the fleet to change to signals, and it stays lit in the story's last frame.
 *
 * The ark sits at `translate(224 61) scale(0.8)`, so its porthole (520, 474) lands at (640, 440):
 * 40 % and 48.9 % of the canvas, where the HTML porthole goes, at the same 0.8.
 */
@Component({
  selector: 'app-escena-epilogo-flota',
  imports: [MascotaVivaComponent],
  template: `
    <div class="k-mundo cine-ef">
      <svg #lienzo viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <radialGradient id="cine-ef-senal" cx="0.42" cy="0.38" r="0.7">
            <stop offset="0" stop-color="#fff1f8" />
            <stop offset="0.45" stop-color="#ff8ac9" />
            <stop offset="1" stop-color="#c4126a" />
          </radialGradient>
          <radialGradient id="cine-ef-foco">
            <stop offset="0" stop-color="#ffe08a" stop-opacity="0.75" />
            <stop offset="1" stop-color="#ffe08a" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="cine-ef-foco-senal">
            <stop offset="0" stop-color="#ff8ac9" stop-opacity="0.7" />
            <stop offset="1" stop-color="#ff8ac9" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="cine-ef-tapa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#6d5a8e" />
            <stop offset="1" stop-color="#3b2d5a" />
          </linearGradient>
        </defs>

        <g #cielo></g>
        <g #atras class="cine-ef__atras" transform="translate(380 -10) scale(0.5)"></g>

        <!-- The huge manual: closed, strapped, dusty, tied to the deck so it does not drift off. -->
        <g class="cine-ef__manual" transform="translate(1120 104)">
          <path
            d="M-96 74L-120 186M96 74L130 186"
            stroke="#8b7fae"
            stroke-width="3"
            stroke-dasharray="6 6"
          />
          <rect
            x="-150"
            y="-62"
            width="300"
            height="136"
            rx="10"
            fill="#efe4c8"
            stroke="#2b1b33"
            stroke-width="5"
          />
          <path
            d="M-142 -40H142M-142 -22H142M-142 -4H142M-142 14H142M-142 32H142M-142 50H142"
            stroke="#c9b98f"
            stroke-width="2.5"
          />
          <rect
            x="-158"
            y="-78"
            width="316"
            height="34"
            rx="9"
            fill="url(#cine-ef-tapa)"
            stroke="#2b1b33"
            stroke-width="5"
          />
          <rect
            x="-158"
            y="62"
            width="316"
            height="26"
            rx="9"
            fill="url(#cine-ef-tapa)"
            stroke="#2b1b33"
            stroke-width="5"
          />
          <rect
            x="-24"
            y="-86"
            width="48"
            height="182"
            rx="6"
            fill="#8a3b48"
            stroke="#2b1b33"
            stroke-width="4"
          />
          <rect
            x="-14"
            y="-24"
            width="28"
            height="30"
            rx="5"
            fill="#d9b25a"
            stroke="#2b1b33"
            stroke-width="3"
          />
          <g fill="#f4ecd8" opacity="0.55">
            <circle cx="-120" cy="-66" r="3" />
            <circle cx="-70" cy="-70" r="2" />
            <circle cx="60" cy="-68" r="2.5" />
            <circle cx="118" cy="-64" r="2" />
            <circle cx="-150" cy="10" r="2" />
          </g>
        </g>

        <!-- The bridge: a tower on the deck with its door shut and the red lamp of "do not enter". -->
        <g class="cine-ef__puente" transform="translate(1530 213)">
          <path
            d="M-62 0V-104C-62 -134 62 -134 62 -104V0Z"
            fill="#4a3b6c"
            stroke="#2b1b33"
            stroke-width="5"
          />
          <rect x="-46" y="-112" width="92" height="16" rx="8" fill="#1d1533" />
          <rect
            x="-30"
            y="-78"
            width="60"
            height="78"
            rx="4"
            fill="#2f2650"
            stroke="#2b1b33"
            stroke-width="4"
          />
          <path d="M0 -78V0" stroke="#1b1533" stroke-width="4" />
          <circle cy="-88" r="7" fill="#ff5d6c" />
        </g>

        <g #arca transform="translate(224 61) scale(0.8)"></g>
      </svg>

      <!-- The kid's porthole, over the ark's own: the same drawing, so the scene can light it. It is
           HTML with its own small SVG because it never stops moving (the wave, later the rings), and
           a loop inside the ark's SVG would repaint the whole ark on every frame. -->
      <div class="k-actor cine-ef__ventana" style="--x: 40; --y: 48.91; --w: 10">
        <div class="k-cuerpo">
          <svg viewBox="-80 -80 160 160">
            <g transform="scale(0.8)">
              <circle class="cine-ef__foco" r="96" fill="url(#cine-ef-foco)" />
              <circle
                class="cine-ef__foco cine-ef__foco--senal"
                r="98"
                fill="url(#cine-ef-foco-senal)"
              />
              <circle
                class="cine-ef__aro"
                r="60"
                fill="none"
                stroke="#ff8ac9"
                stroke-width="5"
                stroke-dasharray="10 12"
              />
              <circle class="cine-ef__onda" r="40" fill="none" stroke="#ff8ac9" stroke-width="5" />
              <circle
                class="cine-ef__onda cine-ef__onda--2"
                r="40"
                fill="none"
                stroke="#ff8ac9"
                stroke-width="5"
              />
              <circle r="40" fill="url(#lore-ventana-calida)" />
              <circle class="cine-ef__senal" r="40" fill="url(#cine-ef-senal)" />
              <circle cy="-6" r="12" fill="#6b3a2a" />
              <path d="M-14 40C-14 16 14 16 14 40Z" fill="#ff7a9c" />
              <!-- With a hand at the end: up close, a bare stroke read as a stick, not a wave. -->
              <g transform="translate(10 18)">
                <g class="cine-ef__brazo">
                  <path d="M0 0L14 -22" stroke="#6b3a2a" stroke-width="6" stroke-linecap="round" />
                  <circle cx="14" cy="-22" r="5" fill="#6b3a2a" />
                </g>
              </g>
              <circle r="40" fill="none" stroke="#2b1b33" stroke-width="5" />
            </g>
          </svg>
        </div>
      </div>

      <!-- "Uno que se pueda tocar": a small manual, open, that floats up next to the porthole. -->
      <div class="k-actor cine-ef__hoja" style="--x: 48.5; --y: 37; --w: 4.2">
        <div class="k-cuerpo">
          <svg viewBox="-60 -40 120 80">
            <path
              d="M0 -26C-18 -34-40 -34-54 -28V30C-40 24-18 24 0 32Z"
              fill="#fff8ea"
              stroke="#2b1b33"
              stroke-width="4"
            />
            <path
              d="M0 -26C18 -34 40 -34 54 -28V30C40 24 18 24 0 32Z"
              fill="#fff8ea"
              stroke="#2b1b33"
              stroke-width="4"
            />
            <path
              d="M-44 -14C-32 -18-18 -18-10 -14M-44 0C-32 -4-18 -4-10 0M-44 14C-32 10-24 10-16 13"
              stroke="#c9b98f"
              stroke-width="3"
              fill="none"
            />
            <circle cx="27" cy="0" r="10" fill="#ff8ac9" stroke="#2b1b33" stroke-width="3" />
            <path
              d="M27 -10V-18M27 10V18M17 0H9M37 0H45"
              stroke="#ff8ac9"
              stroke-width="3"
              stroke-linecap="round"
            />
          </svg>
        </div>
      </div>

      <div class="k-actor k-nave cine-ef__nave" style="--x: 36; --y: 73; --w: 6.2; --i: 1">
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>
      <div
        class="k-actor k-nave k-nave--cap cine-ef__nave"
        style="--x: 46; --y: 80; --w: 7.4; --i: 0"
      >
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-cap" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>
      <div class="k-actor k-nave cine-ef__nave" style="--x: 35; --y: 88; --w: 6.2; --i: 2">
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-b" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>

      <div class="k-actor k-mascota" style="--x: 58; --y: 80; --w: 9">
        <div class="k-cuerpo">
          <app-mascota-viva />
        </div>
      </div>
    </div>
  `,
  styles: `
    /* The camera. When the kid speaks it moves in on that window (×2.4, the window from the middle
       of the canvas), stays there for the fear of the manual and the small one that can be touched,
       and opens again on the whole fleet with "¿Cambiamos toda la flota hoy?", so the window that
       turns to signals is seen among all the others. One compositor transition on the whole world
       and no loop of its own; with reduced motion the camera does not move at all. */
    .cine-ef {
      transform-origin: 42% 47%;
      transition: transform 1700ms cubic-bezier(0.45, 0, 0.2, 1);
    }
    .cine.b-nino .cine-ef {
      transform: translate(8%, 3%) scale(2.4);
      /* The new dialog line costs one long frame (~120 ms, measured at 3396×1355): starting the
         camera in that frame made it lurch. Once the line is in, it starts smooth; going back out
         keeps the same wait. */
      transition-delay: 300ms;
    }
    .cine.b-nino.b-toda-la-flota .cine-ef {
      transform: none;
      transition-duration: 1400ms;
    }
    @media (prefers-reduced-motion: reduce) {
      .cine.b-nino .cine-ef {
        transform: none;
      }
    }

    /* The fleet arrives with the title: it is the place, it does not pop in. Its sky and the ark go
       past the 16:9 frame, so a wide screen sees more of it. */
    .cine-ef > svg {
      overflow: visible;
      opacity: 0;
      transition: opacity 900ms ease-out;
    }
    .cine.b-arca .cine-ef > svg {
      opacity: 1;
    }
    .cine-ef__ventana {
      opacity: 0;
      transition: opacity 900ms ease-out;
    }
    .cine.b-arca .cine-ef__ventana {
      opacity: 1;
    }

    /* ---- The manual: still, until the kid names it; then it shudders once ---- */
    .cine-ef__manual {
      transition: opacity 900ms ease-out;
    }
    .cine.b-nino .cine-ef__manual {
      animation: cine-ef-tiembla 700ms ease-in-out 400ms 2;
    }
    .cine.b-tocable .cine-ef__manual {
      opacity: 0.55;
    }
    @keyframes cine-ef-tiembla {
      25% {
        translate: -4px 0;
      }
      75% {
        translate: 4px 0;
      }
    }

    /* ---- The kid: waves all along, and the porthole is lit when the kid speaks ---- */
    .cine-ef__brazo {
      transform-box: fill-box;
      transform-origin: 0% 100%;
      animation: cine-ef-saluda 1.6s ease-in-out infinite alternate;
    }
    .cine.b-nino .cine-ef__brazo {
      animation-duration: 0.45s;
    }
    @keyframes cine-ef-saluda {
      from {
        rotate: -14deg;
      }
      to {
        rotate: 22deg;
      }
    }
    .cine-ef__foco {
      opacity: 0;
      transition: opacity 700ms ease-out;
    }
    .cine.b-nino .cine-ef__foco {
      opacity: 1;
    }
    .cine-ef__foco--senal,
    .cine.b-nino .cine-ef__foco--senal {
      opacity: 0;
    }

    /* ---- "Una nave a la vez.": one ring around one window ---- */
    .cine-ef__aro {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
      scale: 1.6;
      transition:
        opacity 500ms ease-out,
        scale var(--resorte-suave-ms, 520ms) var(--resorte-suave, ease-out);
    }
    .cine.b-una-nave .cine-ef__aro {
      opacity: 1;
      scale: 1;
      animation: cine-ef-gira 14s linear infinite;
    }
    @keyframes cine-ef-gira {
      to {
        rotate: 1turn;
      }
    }

    /* ---- "Empecemos por la tuya.": the window changes to signals and starts to notify ---- */
    .cine-ef__senal {
      opacity: 0;
      transition: opacity 1100ms ease-out;
    }
    .cine.b-ventana-signal .cine-ef__senal,
    .cine.b-ventana-signal .cine-ef__foco--senal {
      opacity: 1;
    }
    .cine.b-ventana-signal .cine-ef__foco:not(.cine-ef__foco--senal) {
      opacity: 0;
    }
    .cine-ef__onda {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
    }
    .cine.b-ventana-signal .cine-ef__onda {
      animation: cine-ef-onda 2.8s ease-out 600ms infinite;
    }
    .cine.b-ventana-signal .cine-ef__onda--2 {
      animation-delay: 2s;
    }
    @keyframes cine-ef-onda {
      from {
        opacity: 0.9;
        scale: 1;
      }
      to {
        opacity: 0;
        scale: 2.3;
      }
    }

    /* ---- The small manual: floats up beside the window, and stays ---- */
    .cine-ef__hoja > .k-cuerpo {
      opacity: 0;
      transform: translateY(4cqh) scale(0.4) rotate(-12deg);
      transition:
        opacity 300ms ease-out,
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out);
    }
    .cine.b-tocable .cine-ef__hoja > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    .cine.b-tocable .cine-ef__hoja svg {
      animation: cine-ef-flota 3s ease-in-out infinite alternate;
    }
    @keyframes cine-ef-flota {
      to {
        translate: 0 -6%;
        rotate: 3deg;
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscenaEpilogoFlotaComponent {
  private readonly lienzo = viewChild.required<ElementRef<SVGSVGElement>>('lienzo');
  private readonly cielo = viewChild.required<ElementRef<SVGGElement>>('cielo');
  private readonly atras = viewChild.required<ElementRef<SVGGElement>>('atras');
  private readonly arca = viewChild.required<ElementRef<SVGGElement>>('arca');

  constructor() {
    // The lore draws imperatively, with its own gradients: drawn once, after the template exists.
    afterNextRender(() => {
      const { defs } = crearDibujo(this.lienzo().nativeElement);
      dibujarCieloDeAfuera(this.cielo().nativeElement, defs);
      dibujarFlotaDeAtras(this.atras().nativeElement);
      dibujarArca(this.arca().nativeElement);
    });
  }
}
