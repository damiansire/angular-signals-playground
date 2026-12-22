import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { MascotaVivaComponent } from '../../../components-draw/mascota-viva/mascota-viva.component';
import { RemacheComponent } from '../../../components-draw/remache/remache.component';

/**
 * Chapter 2 · El que se entera por otro, now the market network. Remache on her planet asks Angie
 * about a little light she saw at night (one warm light blinks far away; then the sky fills with
 * lights, and the question is lost among them). On the neighbor planet other stranded ships light
 * up; each planet has its goods (fuel there, spare parts here) and each gets a price tag. The fleet's
 * total appears as a dotted node with a question mark; the dotted net draws itself from the three
 * wallets to it and between the planets, and the total fills in by itself. With nobody looking, it
 * dims and breathes.
 *
 * Techniques: the net is REVEALED by masks whose strokes are drawn (stroke-dashoffset), one subpath
 * per thread so each waits for its own delay, as in chapter 1; the lights come in with a staggered
 * delay; numbers change by crossing (transitions delayed per beat), so with reduced motion every
 * frame arrives the same.
 */
@Component({
  selector: 'app-escena-02',
  imports: [MascotaVivaComponent, RemacheComponent],
  template: `
    <div class="k-mundo cine-e2">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <defs>
          <mask
            id="cine-e2-revela"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1600"
            height="900"
          >
            @for (h of hilos; track $index) {
              <path class="cine-e2__revela" pathLength="1" [attr.d]="h" [style.--i]="$index" />
            }
          </mask>
        </defs>
        <!-- The lights of the night: one of them was Angie's lamp. -->
        <g class="cine-e2__luces">
          @for (l of luces; track $index) {
            <circle [attr.cx]="l[0]" [attr.cy]="l[1]" r="5" [style.--i]="$index" />
          }
        </g>
        <g class="cine-e2__lucecita">
          <circle cx="1470" cy="120" r="26" class="cine-e2__halo" />
          <circle cx="1470" cy="120" r="7" />
        </g>
        <!-- The net of the market. -->
        <g class="cine-e2__red" mask="url(#cine-e2-revela)">
          @for (h of hilos; track $index) {
            <path [attr.d]="h" />
          }
        </g>
        <!-- Remache's planet and the neighbor one, each whole inside the frame. -->
        <g class="cine-e2__planetas">
          <circle cx="380" cy="1080" r="360" class="cine-e2__suelo" />
          <ellipse cx="250" cy="800" rx="40" ry="9" class="cine-e2__crater" />
          <ellipse cx="520" cy="850" rx="50" ry="10" class="cine-e2__crater" />
          <circle cx="1260" cy="1060" r="300" class="cine-e2__suelo cine-e2__suelo--vecino" />
          <ellipse cx="1150" cy="850" rx="36" ry="8" class="cine-e2__crater" />
          <ellipse cx="1390" cy="880" rx="44" ry="9" class="cine-e2__crater" />
          @for (v of varados; track $index) {
            <g class="cine-e2__varado" [attr.transform]="v" [style.--i]="$index">
              <rect x="-26" y="-20" width="52" height="20" rx="7" class="cine-e2__barquito" />
              <circle cx="-14" cy="-19" r="8" class="cine-e2__barquito-luz" />
            </g>
          }
        </g>
      </svg>

      <div class="k-actor cine-e2__remache" style="--x: 24; --y: 75; --w: 16">
        <div class="k-cuerpo"><app-remache /></div>
      </div>

      <!-- The goods: spare parts here, fuel on the neighbor planet; each one gets its price. -->
      <div class="k-actor cine-e2__bien" style="--x: 38; --y: 81; --w: 4.4; --i: 0">
        <div class="k-cuerpo cine-e2__repuestos"><span></span></div>
      </div>
      <div class="k-actor cine-e2__bien" style="--x: 67; --y: 83; --w: 3.4; --i: 1">
        <div class="k-cuerpo cine-e2__combustible"><span></span></div>
      </div>
      <div class="k-actor cine-e2__precio" style="--x: 38; --y: 70; --w: 3.4; --i: 0">
        <div class="k-cuerpo">3</div>
      </div>
      <div class="k-actor cine-e2__precio" style="--x: 67; --y: 72; --w: 3.4; --i: 1">
        <div class="k-cuerpo">5</div>
      </div>

      <!-- Each ship's wallet, and the total of the fleet that nobody writes. -->
      @for (b of billeteras; track $index) {
        <div
          class="k-actor cine-e2__billetera"
          [style.--x]="b.x"
          [style.--y]="b.y"
          style="--w: 3.4"
          [style.--i]="$index"
        >
          <div class="k-cuerpo">10</div>
        </div>
      }
      <div class="k-actor cine-e2__total" style="--x: 53; --y: 60; --w: 7">
        <div class="k-cuerpo">
          <span class="cine-e2__v cine-e2__v--antes">?</span>
          <span class="cine-e2__v cine-e2__v--despues">30</span>
        </div>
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

      <div class="k-actor k-mascota" style="--x: 45; --y: 30; --w: 9">
        <div class="k-cuerpo">
          <app-mascota-viva />
        </div>
      </div>
    </div>
  `,
  styles: `
    /* ---- The planets rise into the frame, and go on past the canvas (see chapter 1) ---- */
    .cine-e2 > svg {
      overflow: visible;
    }
    .cine-e2__planetas {
      opacity: 0;
      transform: translateY(160px);
      transition:
        opacity 300ms ease-out,
        transform 900ms var(--resorte-suave, ease-out);
    }
    .cine.b-planetas .cine-e2__planetas {
      opacity: 1;
      transform: none;
    }
    .cine-e2__suelo {
      fill: #e9d8b4;
      stroke: #3a342a;
      stroke-width: 3;
    }
    .cine-e2__suelo--vecino {
      fill: #d9cfe6;
    }
    .cine-e2__crater {
      fill: rgba(60, 40, 20, 0.12);
    }
    .cine-e2__remache > .k-cuerpo {
      rotate: -8deg;
      opacity: 0;
      transform: translateY(18cqh);
      transition:
        opacity 300ms ease-out 200ms,
        transform 900ms var(--resorte-suave, ease-out) 120ms;
    }
    .cine.b-planetas .cine-e2__remache > .k-cuerpo {
      opacity: 1;
      transform: none;
    }

    /* ---- The neighbor's stranded ships light up ---- */
    .cine-e2__barquito {
      fill: #cdc3ad;
      stroke: #3a342a;
      stroke-width: 3;
    }
    .cine-e2__barquito-luz {
      fill: #cdc3ad;
      stroke: #3a342a;
      stroke-width: 2.5;
      transition: fill 300ms ease-out calc(var(--i) * 220ms);
    }
    .cine.b-vecino .cine-e2__barquito-luz {
      fill: #ffd27a;
    }
    .cine.b-vecino .cine-e2__varado {
      animation: cine-e2-salto 600ms cubic-bezier(0.3, 1.4, 0.5, 1) calc(var(--i) * 220ms) both;
    }

    /* ---- Lights in the night: one that blinks, then many ---- */
    .cine-e2__lucecita circle {
      fill: #ffd27a;
      opacity: 0;
      transition: opacity 400ms ease-out;
    }
    /* A soft glow and not a translucent disc: over the night, a translucent yellow reads brown. */
    .cine-e2__lucecita .cine-e2__halo {
      filter: blur(8px);
    }
    .cine.b-lucecita .cine-e2__lucecita circle {
      opacity: 1;
      animation: cine-e2-titila 1.3s ease-in-out infinite;
    }
    .cine-e2__luces circle {
      fill: #ffe3a8;
      opacity: 0;
      transition: opacity 500ms ease-out calc(var(--i) * 140ms);
    }
    .cine.b-luces .cine-e2__luces circle {
      opacity: 1;
      animation: cine-e2-titila 1.8s ease-in-out calc(var(--i) * -0.35s) infinite;
    }

    /* ---- Goods and their prices ---- */
    .cine-e2__bien {
      aspect-ratio: 1 / 1;
    }
    .cine-e2__bien > .k-cuerpo {
      position: relative;
      aspect-ratio: 1 / 1;
      border: 3px solid #3a342a;
      opacity: 0;
      transform: translateY(-6cqh) scale(0.6);
      transition:
        opacity 240ms ease-out calc(var(--i) * 200ms),
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out)
          calc(var(--i) * 200ms);
    }
    .cine.b-carga .cine-e2__bien > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    /* A wooden crate of spare parts: planks and a cross. */
    .cine-e2__repuestos {
      border-radius: 10%;
      background:
        linear-gradient(45deg, transparent 46%, #8a5a2b 46% 54%, transparent 54%),
        repeating-linear-gradient(#d9a066 0 30%, #b9824c 30% 34%);
    }
    /* A red fuel can with its spout. */
    .cine-e2__combustible {
      border-radius: 14% 14% 10% 10%;
      background: linear-gradient(#ff7a68, #d9453a);
    }
    .cine-e2__combustible > span {
      position: absolute;
      top: -26%;
      right: 12%;
      width: 26%;
      height: 26%;
      border: 3px solid #3a342a;
      border-bottom: 0;
      background: #9a9aa8;
    }
    .cine-e2__precio,
    .cine-e2__billetera {
      aspect-ratio: 1 / 1;
    }
    .cine-e2__precio > .k-cuerpo,
    .cine-e2__billetera > .k-cuerpo {
      display: grid;
      place-items: center;
      aspect-ratio: 1 / 1;
      border: 3px solid #3a342a;
      font:
        700 clamp(10px, 1.6cqw, 26px) / 1 ui-monospace,
        Menlo,
        Consolas,
        monospace;
      color: #201d16;
      opacity: 0;
      transform: scale(0.4);
      transition:
        opacity 220ms ease-out calc(var(--i) * 180ms),
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out)
          calc(var(--i) * 180ms);
    }
    /* A price is a coin: round and golden. */
    .cine-e2__precio > .k-cuerpo {
      border-radius: 50%;
      background: radial-gradient(circle at 36% 32%, #fff2c2 0%, #ffcf5a 50%, #d9952a 100%);
    }
    .cine.b-precios .cine-e2__precio > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    /* A wallet is the amber box of chapter 1, small. */
    .cine-e2__billetera > .k-cuerpo {
      border-radius: 22%;
      background: radial-gradient(circle at 38% 30%, #ffe0a8 0%, #f2ab41 55%, #d98a24 100%);
    }
    .cine.b-flota .cine-e2__billetera > .k-cuerpo {
      opacity: 1;
      transform: none;
    }

    /* ---- The fleet's total: dotted, it fills in by itself, and rests unread ---- */
    .cine-e2__total {
      aspect-ratio: 1 / 1;
    }
    .cine-e2__total > .k-cuerpo {
      display: grid;
      place-items: center;
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      border: 4px dotted #3a342a;
      background: radial-gradient(circle at 40% 32%, #d8f6ec 0%, #a7ead9 50%, #4fb39b 100%);
      opacity: 0;
      transform: scale(0.5);
      transition:
        opacity 260ms ease-out 300ms,
        transform var(--resorte-rebote-ms, 620ms) var(--resorte-rebote, ease-out) 300ms,
        filter 900ms ease-out;
    }
    .cine.b-flota .cine-e2__total > .k-cuerpo {
      opacity: 1;
      transform: none;
    }
    .cine.b-reposo .cine-e2__total > .k-cuerpo {
      filter: saturate(0.2) brightness(0.75);
      animation: cine-e2-respira 2.6s ease-in-out 900ms infinite;
    }
    .cine-e2__v {
      grid-area: 1 / 1;
      font:
        700 clamp(14px, 2.8cqw, 44px) / 1 ui-monospace,
        Menlo,
        Consolas,
        monospace;
      color: #201d16;
      transition:
        opacity 260ms ease-out 1200ms,
        transform var(--resorte-suave-ms, 520ms) var(--resorte-suave, ease-out) 1200ms;
    }
    .cine-e2__v--despues {
      opacity: 0;
      transform: translateY(40%);
    }
    .cine.b-red .cine-e2__v--antes {
      opacity: 0;
      transform: translateY(-40%);
    }
    .cine.b-red .cine-e2__v--despues {
      opacity: 1;
      transform: none;
    }
    .cine-e2__red path {
      fill: none;
      stroke: #b9ad98;
      stroke-width: 5;
      stroke-linecap: round;
      stroke-dasharray: 0.5 16;
    }
    .cine-e2__revela {
      fill: none;
      stroke: #fff;
      stroke-width: 40;
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      transition: stroke-dashoffset 900ms var(--resorte-suave, ease-out) calc(var(--i) * 160ms);
    }
    .cine.b-red .cine-e2__revela {
      stroke-dashoffset: 0;
    }

    @keyframes cine-e2-titila {
      0%,
      100% {
        opacity: 1;
      }
      50% {
        opacity: 0.35;
      }
    }
    /* With the translate property: transform would replace the attribute that places each stranded
       ship, and on Remache's "hay más varados" they left the planet for the corner of the canvas. */
    @keyframes cine-e2-salto {
      0%,
      100% {
        translate: 0 0;
      }
      40% {
        translate: 0 -14px;
      }
    }
    @keyframes cine-e2-respira {
      0%,
      100% {
        scale: 1;
      }
      50% {
        scale: 0.94;
      }
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Escena02Component {
  /** The neighbor's stranded ships, on top of its planet. */
  protected readonly varados = ['translate(1180 768) rotate(-12)', 'translate(1330 768) rotate(9)'];
  /** Lights all over the night sky, away from the crew and the title. */
  protected readonly luces: readonly (readonly [number, number])[] = [
    [620, 110],
    [880, 70],
    [1080, 190],
    [1240, 90],
    [1380, 260],
    [760, 220],
    [1540, 330],
    [980, 330],
  ];
  /** Each ship's wallet, right of its ship, in % of the frame. */
  protected readonly billeteras = [
    { x: 25, y: 22 },
    { x: 34, y: 37 },
    { x: 19, y: 46 },
  ];
  /**
   * The threads of the net: each wallet to the total, and planet to planet through it. One subpath
   * each: the mask draws each with its own dash and its own delay.
   */
  protected readonly hilos = [
    'M 400 198 C 560 260, 720 380, 820 510',
    'M 544 333 C 640 380, 740 440, 812 520',
    'M 304 414 C 480 470, 660 520, 806 548',
    'M 600 720 C 680 600, 760 560, 848 560 C 940 560, 1010 640, 1070 760',
  ];
}
