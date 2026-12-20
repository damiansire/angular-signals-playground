import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  afterNextRender,
  viewChild,
} from '@angular/core';
import { MascotaVivaComponent } from '../../../components-draw/mascota-viva/mascota-viva.component';
import { caminoDeColina, floresDeLadera, matasDePasto } from '../../inicio-angie';
import { PIEDRA_DE_LA_COLINA, SOMBRA_DE_LA_PIEDRA } from '../../piedra-de-la-colina';

/**
 * Epilogue · The hill, all of them together. The same hill the game opens on, at sunset, and Angie
 * on her stone: this time the crew is with her and she does not look at the sun with longing. The
 * chocolate ice cream and the fries of the prologue's wishes arrive at last; the sun, which is the
 * anomaly seen from Signal Space, glows like a door on "Allá nos esperan"; and on "Sin apuro" the
 * three ships rise slowly toward it, with a glint of gem on their hulls: Signal Space changes whoever
 * stays in it, little by little (H4).
 *
 * The landscape is the opening's (`inicio-angie.ts`): its hill, its stone in Angie's own square, its
 * grass and flowers, drawn in the same 1920 × 1080 so the two read as one place. Everything that
 * moves is CSS on the beats.
 */
@Component({
  selector: 'app-escena-epilogo-colina',
  imports: [MascotaVivaComponent],
  template: `
    <div class="k-mundo cine-ec">
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <linearGradient id="cine-ec-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#5d4a8c" />
            <stop offset="0.32" stop-color="#b8a3d8" />
            <stop offset="0.6" stop-color="#f1b0bb" />
            <stop offset="0.8" stop-color="#ffcd96" />
            <stop offset="1" stop-color="#f2c49c" />
          </linearGradient>
          <radialGradient id="cine-ec-halo">
            <stop offset="0" stop-color="#fff1c4" stop-opacity="0.9" />
            <stop offset="0.35" stop-color="#ffcf8a" stop-opacity="0.45" />
            <stop offset="1" stop-color="#ffb877" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="cine-ec-lejos" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#b79ab8" />
            <stop offset="1" stop-color="#d3b6b3" />
          </linearGradient>
          <linearGradient id="cine-ec-medio" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#8f9f8c" />
            <stop offset="1" stop-color="#a7a88f" />
          </linearGradient>
          <linearGradient id="cine-ec-colina" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#7fa77f" />
            <stop offset="0.4" stop-color="#5a8b6c" />
            <stop offset="1" stop-color="#36614f" />
          </linearGradient>
        </defs>

        <!-- Wider than the frame: an ultrawide screen sees more sunset, not a band of night. -->
        <rect x="-1920" y="-1080" width="5760" height="3240" fill="url(#cine-ec-cielo)" />
        <g fill="#fff4ea">
          <path
            opacity=".55"
            d="M300 250c20-40 90-48 120-14 18-34 84-36 104 8 40-6 66 22 58 52H262c-26-18-6-52 38-46Z"
          />
          <path
            opacity=".45"
            d="M820 150c14-26 62-30 82-8 14-22 58-22 70 6 28-4 46 16 40 34H794c-18-12-4-34 26-32Z"
          />
        </g>

        <!-- The sun, low: the anomaly seen from here, and the way home. -->
        <g class="cine-ec__sol" transform="translate(1510 610)">
          <circle class="cine-ec__halo" r="260" fill="url(#cine-ec-halo)" />
          <circle r="84" fill="#ffd98a" />
          <circle r="66" fill="#fff0c2" />
        </g>

        <path
          fill="url(#cine-ec-lejos)"
          d="M-1920 770C-1500 700-900 690-500 740S-130 815-40 760C140 650 300 640 470 700S760 640 920 690s300-40 470 0 330 70 570 10C2200 640 2900 700 3840 740V2160H-1920Z"
        />
        <path
          fill="url(#cine-ec-medio)"
          d="M-1920 850C-1400 800-800 790-300 820S-120 865-40 830C120 760 280 770 420 800s240-30 380 0 680-20 820 10 260 0 340-30C2120 720 3000 790 3840 830V2160H-1920Z"
        />
        <path fill="url(#cine-ec-colina)" [attr.d]="colina" />
        <rect x="-1920" y="1078" width="5760" height="1100" fill="#36614f" />
        <ellipse cx="960" cy="804" rx="300" ry="34" fill="#ffd9a0" opacity="0.35" />
        <g>
          @for (f of flores; track $index) {
            <circle [attr.cx]="f.x" [attr.cy]="f.y" [attr.r]="f.r" [attr.fill]="f.color" />
          }
        </g>
        <g opacity="0.85">
          @for (m of matas; track $index) {
            <path [attr.d]="m.d" [attr.fill]="m.tono" />
          }
        </g>
      </svg>

      <!-- The door's rings, over the sun: HTML, because they loop, and a loop inside the landscape's
           SVG would repaint all of it on every frame. They are the sun's light, not an actor: the
           captain flies into them. -->
      <div class="cine-ec__anillos">
        <svg viewBox="-240 -240 480 480">
          <circle class="cine-ec__puerta" r="118" fill="none" stroke="#fff1c4" stroke-width="5" />
          <circle
            class="cine-ec__puerta cine-ec__puerta--2"
            r="118"
            fill="none"
            stroke="#fff1c4"
            stroke-width="4"
          />
        </svg>
      </div>

      <!-- The prologue's wishes, kept at last: Nave B's ice cream and Nave A's fries. -->
      <div
        class="k-actor cine-ec__antojo cine-ec__helado"
        style="--x: 21.5; --y: 52; --w: 2.6; --i: 2"
      >
        <div class="k-cuerpo">
          <svg viewBox="-30 -46 60 96">
            <path d="M-17 2L0 46L17 2Z" fill="#e0a060" stroke="#5a3418" stroke-width="3" />
            <path d="M-10 10L8 30M-2 4L12 20M-14 18L2 38" stroke="#b5763a" stroke-width="2" />
            <circle cy="-10" r="20" fill="#6b3a1e" stroke="#3a1d0c" stroke-width="3" />
            <circle cx="-7" cy="-16" r="5" fill="#8a5130" />
            <path
              d="M-19 -1C-12 6-6 0 0 6C6 0 12 6 19 -1"
              fill="#6b3a1e"
              stroke="#3a1d0c"
              stroke-width="3"
            />
          </svg>
        </div>
      </div>
      <div class="k-actor cine-ec__antojo cine-ec__papas" style="--x: 33; --y: 47; --w: 3; --i: 1">
        <div class="k-cuerpo">
          <svg viewBox="-34 -50 68 96">
            <g fill="#ffd15c" stroke="#a8741c" stroke-width="2">
              <rect x="-18" y="-42" width="7" height="40" rx="2" transform="rotate(-10)" />
              <rect x="-7" y="-48" width="7" height="44" rx="2" />
              <rect x="3" y="-44" width="7" height="42" rx="2" transform="rotate(8)" />
              <rect x="12" y="-36" width="7" height="34" rx="2" transform="rotate(16)" />
            </g>
            <path
              d="M-24 -6L24 -6L18 42L-18 42Z"
              fill="#e8483f"
              stroke="#7a1d18"
              stroke-width="3"
            />
            <path d="M-12 12L0 22L12 12" fill="none" stroke="#ffd15c" stroke-width="4" />
          </svg>
        </div>
      </div>

      <div
        class="k-actor k-nave cine-ec__nave cine-ec__nave--a"
        style="--x: 33; --y: 58; --w: 6.2; --i: 1"
      >
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave" x="-70" y="-40" width="140" height="80" />
          </svg>
          <span class="cine-ec__gema"></span>
        </div>
      </div>
      <div
        class="k-actor k-nave cine-ec__nave cine-ec__nave--b"
        style="--x: 21; --y: 64; --w: 6.2; --i: 2"
      >
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-b" x="-70" y="-40" width="140" height="80" />
          </svg>
          <span class="cine-ec__gema"></span>
        </div>
      </div>
      <div
        class="k-actor k-nave k-nave--cap cine-ec__nave cine-ec__nave--cap"
        style="--x: 68; --y: 60; --w: 7.4; --i: 0"
      >
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-cap" x="-70" y="-40" width="140" height="80" />
          </svg>
          <span class="cine-ec__gema"></span>
        </div>
      </div>

      <!-- Angie on her stone, in her own square as on the opening hill: the stone's top edge is at
           her hips, so she sits on it. -->
      <div class="k-actor k-mascota cine-ec__angie" style="--x: 49.72; --y: 64.7; --w: 15">
        <div class="k-cuerpo">
          <svg class="cine-ec__piedra" viewBox="0 0 1080 1080">
            <ellipse
              [attr.cx]="sombra.cx"
              [attr.cy]="sombra.cy"
              [attr.rx]="sombra.rx"
              [attr.ry]="sombra.ry"
              [attr.fill]="sombra.fill"
            />
            @for (p of piedra; track $index) {
              <path [attr.fill]="p.fill" [attr.d]="p.d" />
            }
          </svg>
          <app-mascota-viva />
        </div>
      </div>
    </div>
  `,
  styles: `
    /* The sky and the hills go past the 16:9 frame: a wide screen sees more of the place. */
    .cine-ec > svg {
      overflow: visible;
    }

    /* ---- The sun: on "Allá nos esperan" it glows like a door, with rings that open outward ---- */
    .cine-ec__halo {
      transform-box: fill-box;
      transform-origin: center;
      transition:
        opacity 1200ms ease-out,
        scale 1600ms ease-out;
      opacity: 0.7;
    }
    .cine.b-sol-puerta .cine-ec__halo {
      opacity: 1;
      scale: 1.18;
    }
    .cine-ec__anillos {
      position: absolute;
      left: 78.65%;
      top: 56.48%;
      width: 25%;
      translate: -50% -50%;
      pointer-events: none;
    }
    .cine-ec__anillos svg {
      display: block;
      width: 100%;
      overflow: visible;
    }
    .cine-ec__puerta {
      opacity: 0;
      transform-box: fill-box;
      transform-origin: center;
    }
    .cine.b-sol-puerta .cine-ec__puerta {
      animation: cine-ec-onda 3.2s ease-out infinite;
    }
    .cine.b-sol-puerta .cine-ec__puerta--2 {
      animation-delay: 1.6s;
    }
    @keyframes cine-ec-onda {
      from {
        opacity: 0.85;
        scale: 0.8;
      }
      to {
        opacity: 0;
        scale: 2;
      }
    }

    /* ---- The wishes: each one pops in on its line, with a little bounce ---- */
    .cine-ec__antojo > .k-cuerpo {
      opacity: 0;
      transform: translateY(2cqh) scale(0.3);
      transform-origin: 50% 100%;
      transition:
        opacity 220ms ease-out,
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out);
    }
    .cine.b-helado .cine-ec__helado > .k-cuerpo,
    .cine.b-papas .cine-ec__papas > .k-cuerpo {
      opacity: 1;
      transform: none;
    }

    /* ---- Angie: the stone behind her, her body in front, both in the same square ---- */
    .cine-ec__angie .k-cuerpo {
      position: relative;
      aspect-ratio: 1 / 1;
    }
    .cine-ec__piedra {
      position: absolute;
      inset: 0;
    }
    .cine-ec__angie app-mascota-viva {
      position: relative;
    }

    /* ---- "Vamos. Sin apuro.": the three rise toward the sun, slowly, and the gem shows ---- */
    /* The ice cream and the fries go home with the ships that asked for them. */
    .cine-ec__nave,
    .cine-ec__antojo {
      transition: translate 3.6s cubic-bezier(0.45, 0, 0.3, 1) calc(var(--i, 0) * 260ms);
    }
    .cine.b-sin-apuro :is(.cine-ec__nave, .cine-ec__antojo) {
      translate: -50% calc(-50% - 9cqh);
    }
    .cine.b-sin-apuro .cine-ec__nave--cap {
      translate: calc(-50% + 3cqw) calc(-50% - 12cqh);
    }
    .cine-ec__nave > .k-cuerpo {
      position: relative;
    }
    .cine-ec__gema {
      position: absolute;
      left: 46%;
      top: 34%;
      width: 18%;
      aspect-ratio: 1 / 1;
      /* A glint is a gradient, not a filter: nothing that moves here carries one (rule 3). */
      background: radial-gradient(circle, #fff 0 30%, #ffd1ea 55%, #ff8ac9 100%);
      clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
      opacity: 0;
      scale: 0.2;
    }
    .cine.b-sin-apuro .cine-ec__gema {
      animation: cine-ec-destello 1400ms ease-out calc(900ms + var(--i, 0) * 380ms) both;
    }
    @keyframes cine-ec-destello {
      40% {
        opacity: 1;
        scale: 1;
      }
      to {
        opacity: 0;
        scale: 0.4;
        rotate: 45deg;
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EscenaEpilogoColinaComponent {
  private readonly angie = viewChild.required(MascotaVivaComponent);
  protected readonly colina = caminoDeColina();
  protected readonly matas = matasDePasto(11, 70);
  protected readonly flores = floresDeLadera(23, 46);
  protected readonly piedra = PIEDRA_DE_LA_COLINA;
  protected readonly sombra = SOMBRA_DE_LA_PIEDRA;

  constructor() {
    // Already seated when the iris opens, as on the opening hill: she does not climb the stone.
    afterNextRender(() => this.angie().sentarse(true));
  }
}
