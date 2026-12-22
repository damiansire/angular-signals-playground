import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { MascotaVivaComponent } from '../../../components-draw/mascota-viva/mascota-viva.component';
import { RemacheComponent } from '../../../components-draw/remache/remache.component';

/**
 * Chapter 1 · El que avisa. Below the crew there is a planet, and Remache lies on it with her nose
 * in the dust, the amber box tipped over beside her. She wakes up (the lids rise, the antenna's bulb
 * lights); far away, other stranded ships light up on their planets; a dotted net ties them all
 * together into a society; the amber box rises as its money box, and a coin drops into it.
 *
 * Techniques: the net is REVEALED by a mask whose stroke is drawn (stroke-dashoffset), so the dots
 * appear little by little without stretching; the far ships come in one after another with a
 * staggered delay; the coin falls with the bounce spring.
 */
@Component({
  selector: 'app-escena-01',
  imports: [MascotaVivaComponent, RemacheComponent],
  template: `
    <div class="k-mundo cine-e1">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <mask
            id="cine-e1-revela"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1600"
            height="900"
          >
            <path class="cine-e1__revela" pathLength="1" [attr.d]="red" />
          </mask>
        </defs>
        <!-- The net of the society: from Remache's planet to every stranded ship. -->
        <path class="cine-e1__red" mask="url(#cine-e1-revela)" [attr.d]="red" />
        <g class="cine-e1__varados">
          @for (v of varados; track $index) {
            <g class="cine-e1__varado" [style.--i]="$index" [attr.transform]="v.en">
              <circle [attr.r]="v.r" />
              <path [attr.d]="v.crater" class="cine-e1__crater" />
              <g [attr.transform]="'translate(0 ' + -v.r + ') rotate(' + v.giro + ')'">
                <rect x="-11" y="-9" width="22" height="9" rx="3" class="cine-e1__barquito" />
                <circle cx="-6" cy="-8" r="4" class="cine-e1__barquito-luz" />
              </g>
            </g>
          }
        </g>
        <!-- Remache's planet, whole inside the frame: wider than it, its edge was cut straight
             wherever the frame is narrower than the screen. -->
        <g class="cine-e1__planeta">
          <circle cx="1010" cy="1250" r="560" class="cine-e1__suelo" />
          <ellipse cx="760" cy="820" rx="40" ry="9" class="cine-e1__crater" />
          <ellipse cx="1300" cy="830" rx="34" ry="8" class="cine-e1__crater" />
          <ellipse cx="1060" cy="870" rx="60" ry="12" class="cine-e1__crater" />
          <!-- The flag of the base, the same one that waits there when the chapter closes. -->
          <g transform="translate(745 757) rotate(-28)">
            <g class="cine-e1__bandera">
              <path d="M-3 6V-118H3V6Z" fill="#efe3c8" />
              <path
                class="cine-e1__tela"
                d="M3 -116C22 -126 40 -106 62 -116V-78C40 -68 22 -88 3 -78Z"
                fill="#ffcf5a"
              />
            </g>
          </g>
          <!-- The furrow her crash left. -->
          <path d="M1000 735C930 738 860 748 800 762" class="cine-e1__surco" />
        </g>
      </svg>

      <div class="k-actor cine-e1__remache" style="--x: 62; --y: 76; --w: 23">
        <div class="k-cuerpo"><app-remache [despierta]="false" /></div>
      </div>
      <div class="k-actor cine-e1__polvo" style="--x: 51; --y: 83; --w: 7">
        <span style="--i: 0"></span><span style="--i: 1"></span><span style="--i: 2"></span>
      </div>

      <div class="k-actor cine-e1__caja" style="--x: 79; --y: 81; --w: 6.4">
        <div class="k-cuerpo">
          <span class="cine-e1__ranura"></span>
          <span class="cine-e1__valor">10</span>
        </div>
      </div>
      <div class="k-actor cine-e1__moneda" style="--x: 80; --y: 46; --w: 3.2">
        <div class="k-cuerpo"></div>
      </div>
      <div
        class="k-actor k-onda cine-e1__onda"
        style="--x: 80; --y: 62; --w: 15; --acento: #eb9b3c"
      >
        <span style="--i: 0"></span><span style="--i: 1"></span><span style="--i: 2"></span>
      </div>

      <div class="k-actor k-nave" style="--x: 17; --y: 24; --w: 6.4; --i: 0">
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>
      <div class="k-actor k-nave k-nave--cap" style="--x: 25; --y: 38; --w: 7.6; --i: 1">
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-cap" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>
      <div class="k-actor k-nave" style="--x: 11; --y: 46; --w: 6; --i: 2">
        <div class="k-cuerpo">
          <svg class="k-flota" viewBox="-70 -40 140 80">
            <use href="#cine-nave-b" x="-70" y="-40" width="140" height="80" />
          </svg>
        </div>
      </div>

      <div class="k-actor k-mascota" style="--x: 44; --y: 42; --w: 9">
        <div class="k-cuerpo">
          <app-mascota-viva />
        </div>
      </div>
    </div>
  `,
  styles: `
    /* ---- The planet: it rises into the frame from below, and goes on past the canvas: cut at its
       edge, on a screen that is not 16:9 it floated as a dome with a flat bottom ---- */
    .cine-e1 > svg {
      overflow: visible;
    }
    .cine-e1__planeta {
      opacity: 0;
      transform: translateY(160px);
      transition:
        opacity 300ms ease-out,
        transform 900ms var(--resorte-suave, ease-out);
    }
    .cine.b-planeta .cine-e1__planeta {
      opacity: 1;
      transform: none;
    }
    .cine-e1__suelo {
      fill: #e9d8b4;
      stroke: #3a342a;
      stroke-width: 3;
    }
    .cine-e1__crater {
      fill: #d9c296;
      stroke: none;
    }
    .cine-e1__surco {
      fill: none;
      stroke: #c9ae7c;
      stroke-width: 7;
      stroke-linecap: round;
    }

    /* ---- The flag: planted with a bounce, on Ship A's word ---- */
    .cine-e1__bandera {
      stroke: #3a342a;
      stroke-width: 3;
      stroke-linejoin: round;
      scale: 1 0;
      transition: scale var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out);
    }
    .cine.b-base .cine-e1__bandera {
      scale: 1;
    }
    .cine-e1__tela {
      transform-origin: 3px -97px;
    }
    .cine.b-base .cine-e1__tela {
      animation: cine-e1-flamea 2.4s ease-in-out infinite alternate;
    }

    /* ---- Remache: lies tilted with her nose in the dust; wakes with a hop ---- */
    .cine-e1__remache > .k-cuerpo {
      rotate: -15deg;
      opacity: 0;
      transform: translateY(18cqh);
      transition:
        opacity 300ms ease-out 200ms,
        transform 900ms var(--resorte-suave, ease-out) 120ms;
    }
    .cine.b-planeta .cine-e1__remache > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    .cine.b-remache .cine-e1__remache > .k-cuerpo {
      animation: cine-e1-salto 700ms cubic-bezier(0.3, 1.4, 0.5, 1) both;
    }
    .cine.b-remache .cine-e1__remache .rem__parpado {
      translate: 0 0;
    }
    .cine.b-remache .cine-e1__remache .rem__ceja {
      translate: 0 -1px;
    }
    .cine.b-remache .cine-e1__remache .rem__foco {
      fill: #ffd27a;
    }
    .cine.b-planeta .cine-e1__remache .rem__humo circle {
      animation: cine-e1-humo 3.2s ease-out infinite;
    }
    .cine-e1__remache .rem__humo circle:nth-child(2) {
      animation-delay: -1.1s;
    }
    .cine-e1__remache .rem__humo circle:nth-child(3) {
      animation-delay: -2.2s;
    }
    /* The dust her hop shakes off. */
    .cine-e1__polvo {
      aspect-ratio: 1 / 1;
      pointer-events: none;
    }
    .cine-e1__polvo > span {
      position: absolute;
      left: calc(30% + var(--i) * 20%);
      bottom: 20%;
      width: 26%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: #d9c296;
      opacity: 0;
    }
    .cine.b-remache .cine-e1__polvo > span {
      animation: cine-e1-polvo 900ms ease-out calc(var(--i) * 70ms) both;
    }

    /* ---- The amber box: Remache's cargo, then the money box ---- */
    .cine-e1__caja {
      aspect-ratio: 1 / 1;
    }
    .cine-e1__caja > .k-cuerpo {
      position: relative;
      aspect-ratio: 1 / 1;
      display: grid;
      place-items: center;
      border-radius: 22%;
      border: 3px solid #3a342a;
      background: radial-gradient(circle at 38% 30%, #ffe0a8 0%, #f2ab41 55%, #d98a24 100%);
      box-shadow:
        inset 0 -6px 12px rgba(120, 70, 10, 0.35),
        0 18px 30px -18px rgba(90, 60, 20, 0.55);
      opacity: 0;
      rotate: 14deg;
      transform: translateY(18cqh);
      transition:
        opacity 300ms ease-out 260ms,
        rotate var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out),
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out) 160ms;
    }
    .cine.b-planeta .cine-e1__caja > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    .cine.b-moneda .cine-e1__caja > .k-cuerpo {
      rotate: 0deg;
      transform: translateY(-17cqh) scale(1.5);
      box-shadow:
        inset 0 -6px 12px rgba(120, 70, 10, 0.35),
        0 0 40px 6px rgba(255, 196, 92, 0.55);
    }
    .cine.b-guardar .cine-e1__caja > .k-cuerpo {
      animation: cine-e1-pulso 900ms cubic-bezier(0.3, 1.4, 0.5, 1) 520ms 2;
    }
    .cine-e1__ranura {
      position: absolute;
      top: 12%;
      width: 46%;
      height: 9%;
      border-radius: 99px;
      background: #3a2a14;
      opacity: 0;
      transition: opacity 260ms ease-out 400ms;
    }
    .cine.b-moneda .cine-e1__ranura {
      opacity: 1;
    }
    .cine-e1__valor {
      font:
        700 clamp(12px, 2.4cqw, 36px) / 1 ui-monospace,
        Menlo,
        Consolas,
        monospace;
      color: #201d16;
      opacity: 0;
      transform: translateY(40%);
      transition:
        opacity 260ms ease-out 520ms,
        transform var(--resorte-suave-ms, 520ms) var(--resorte-suave, ease-out) 520ms;
    }
    .cine.b-guardar .cine-e1__valor {
      opacity: 1;
      transform: none;
    }

    /* ---- The coin: appears above the box, then drops into its slot ---- */
    .cine-e1__moneda {
      aspect-ratio: 1 / 1;
    }
    .cine-e1__moneda > .k-cuerpo {
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      border: 3px solid #3a342a;
      background: radial-gradient(circle at 36% 32%, #fff2c2 0%, #ffcf5a 50%, #d9952a 100%);
      box-shadow: inset 0 0 0 4px rgba(255, 255, 255, 0.35);
      opacity: 0;
      transform: scale(0.4);
      transition:
        opacity 260ms ease-out 380ms,
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out) 380ms;
    }
    .cine.b-moneda .cine-e1__moneda > .k-cuerpo {
      opacity: 1;
      transform: none;
      animation: cine-e1-gira 1.4s ease-in-out 900ms infinite;
    }
    .cine.b-guardar .cine-e1__moneda > .k-cuerpo {
      opacity: 0;
      animation: cine-e1-cae 520ms cubic-bezier(0.55, 0, 0.9, 0.5) both;
    }
    .cine-e1__onda {
      pointer-events: none;
    }
    .cine.b-guardar .cine-e1__onda > span {
      animation-name: cine-onda;
      animation-delay: calc(500ms + var(--i, 0) * 0.24s);
    }

    /* ---- The stranded ones far away, and the net that ties them ---- */
    .cine-e1__varado {
      opacity: 0;
      transition: opacity 400ms ease-out calc(var(--i) * 220ms);
    }
    .cine.b-varados .cine-e1__varado {
      opacity: 1;
    }
    .cine-e1__varado > circle {
      fill: #efe7d4;
      stroke: #3a342a;
      stroke-width: 3;
    }
    .cine-e1__barquito {
      fill: #cdc3ad;
      stroke: #3a342a;
      stroke-width: 2.5;
    }
    .cine-e1__barquito-luz {
      fill: #cdc3ad;
      stroke: #3a342a;
      stroke-width: 2;
    }
    .cine.b-varados .cine-e1__barquito-luz {
      fill: #ffd27a;
      animation: cine-e1-titila 1.6s ease-in-out calc(var(--i) * -0.4s) infinite;
    }
    .cine-e1__red {
      fill: none;
      stroke: #b9ad98;
      stroke-width: 5;
      stroke-linecap: round;
      stroke-dasharray: 0.5 16;
    }
    .cine-e1__revela {
      fill: none;
      stroke: #fff;
      stroke-width: 40;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transition: stroke-dashoffset 1600ms var(--resorte-suave, ease-out);
    }
    .cine.b-sociedad .cine-e1__revela {
      stroke-dashoffset: 0;
    }

    @keyframes cine-e1-salto {
      0%,
      100% {
        transform: none;
      }
      35% {
        transform: translateY(-3cqh) rotate(4deg);
      }
    }
    @keyframes cine-e1-flamea {
      from {
        transform: skewY(-3deg);
      }
      to {
        transform: skewY(4deg) scaleX(0.94);
      }
    }
    @keyframes cine-e1-humo {
      from {
        opacity: 0.6;
        transform: translateY(0) scale(0.7);
      }
      to {
        opacity: 0;
        transform: translateY(-40px) scale(1.4);
      }
    }
    @keyframes cine-e1-polvo {
      from {
        opacity: 0.8;
        transform: translate(0, 0) scale(0.5);
      }
      to {
        opacity: 0;
        transform: translate(calc((var(--i) - 1) * 60%), -80%) scale(1.4);
      }
    }
    @keyframes cine-e1-pulso {
      0%,
      100% {
        scale: 1;
      }
      35% {
        scale: 1.08;
      }
    }
    @keyframes cine-e1-gira {
      0%,
      100% {
        transform: scaleX(1);
      }
      50% {
        transform: scaleX(0.25);
      }
    }
    @keyframes cine-e1-cae {
      from {
        opacity: 1;
        transform: none;
      }
      85% {
        opacity: 1;
      }
      to {
        opacity: 0;
        transform: translateY(150%) scale(0.7);
      }
    }
    @keyframes cine-e1-titila {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.45;
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Escena01Component {
  /** The far planets, each with a stranded ship on top: `en` places it in the 1600 × 900 frame. */
  protected readonly varados = [
    { en: 'translate(1190 150)', r: 34, giro: -18, crater: 'M-14 6a8 4 0 1 0 16 0a8 4 0 1 0-16 0' },
    { en: 'translate(1400 250)', r: 26, giro: 12, crater: 'M2 8a7 3 0 1 0 14 0a7 3 0 1 0-14 0' },
    { en: 'translate(980 120)', r: 22, giro: -8, crater: 'M-8 4a6 3 0 1 0 12 0a6 3 0 1 0-12 0' },
    { en: 'translate(1520 110)', r: 20, giro: 20, crater: 'M-6 6a5 2 0 1 0 10 0a5 2 0 1 0-10 0' },
  ];
  /**
   * One stroke from Remache's planet through all of them. A single subpath: the mask draws it with
   * one dash, and a second subpath would not wait for the first.
   */
  protected readonly red =
    'M 1050 700 C 1000 520, 960 300, 980 120 C 1050 110, 1130 120, 1190 150 ' +
    'C 1280 170, 1350 200, 1400 250 C 1450 200, 1490 150, 1520 110';
}
