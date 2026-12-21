import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Her cup of coffee with the hands that hold it, in front of her and in her own units: the one of her
 * breakfast and the one she has by the window when it rains.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appTaza]',
  template: `
    <svg:defs>
      <svg:linearGradient
        id="tz-angular"
        x1="0"
        x2="222"
        y1="200"
        y2="30"
        gradientUnits="userSpaceOnUse"
      >
        <svg:stop offset="0" stop-color="#e40035" />
        <svg:stop offset=".45" stop-color="#f60a48" />
        <svg:stop offset="1" stop-color="#b026ff" />
      </svg:linearGradient>
    </svg:defs>
    <!-- Her arms stay at her shoulders and bend: only the hands go up with the cup. -->
    <svg:g fill="none" stroke="#eadbe7" stroke-width="60" stroke-linecap="round">
      <svg:path class="taza__brazo taza__brazo--l" d="M290 590Q340 800 478 800" />
      <svg:path class="taza__brazo taza__brazo--r" d="M826 640Q780 826 636 806" />
    </svg:g>
    <svg:g class="taza__en-las-manos">
      <svg:g class="taza__vaso">
        @if (navidad()) {
          <!-- A candy cane hung from the rim. -->
          <svg:g fill="none" stroke-linecap="round" transform="translate(16 26) rotate(20 600 700)">
            <svg:path
              d="M604 724V636C604 606 648 606 648 636V646"
              stroke="#fffaf0"
              stroke-width="19"
            />
            <svg:path
              d="M604 724V636C604 606 648 606 648 636V646"
              stroke="#d3202c"
              stroke-width="19"
              stroke-linecap="butt"
              stroke-dasharray="11 13"
            />
          </svg:g>
        }
        <svg:path
          d="M626 730C700 716 704 826 616 822"
          fill="none"
          stroke="#f1e4d2"
          stroke-width="20"
        />
        <svg:path d="M472 708H636L622 846Q554 872 486 846Z" fill="#fffaf0" />
        <svg:path d="M472 708H500L510 852Q496 850 486 846Z" fill="#e8d9c4" />
        <svg:ellipse cx="554" cy="708" rx="82" ry="17" fill="#efe1cd" />
        <svg:ellipse cx="554" cy="710" rx="68" ry="12" fill="#6b3f28" />
        @if (navidad()) {
          <svg:g fill="#fffaf0" stroke="#e3d3dc" stroke-width="3">
            <svg:rect
              x="504"
              y="690"
              width="32"
              height="23"
              rx="8"
              transform="rotate(-8 520 700)"
            />
            <svg:rect
              x="545"
              y="688"
              width="32"
              height="24"
              rx="8"
              transform="rotate(10 560 700)"
            />
          </svg:g>
        }
        <!-- The Angular logo, big enough to be read from the other side of the glass. -->
        <svg:g transform="translate(500 732) scale(.485)" fill="url(#tz-angular)">
          <svg:path d="M222.077 39.192L214.058 165.115L137.387 0Z" />
          <svg:path d="M168.972 202.017L111.039 235.073L53.105 202.017L64.888 173.461H157.189Z" />
          <svg:path d="M111.039 62.675L141.396 136.478H80.681Z" />
          <svg:path d="M7.937 165.115L0 39.192L84.69 0Z" />
        </svg:g>
      </svg:g>
      <svg:g fill="#e90464" stroke="#b8004f" stroke-width="5">
        <svg:ellipse cx="484" cy="806" rx="31" ry="37" transform="rotate(-18 484 806)" />
        <svg:ellipse cx="628" cy="810" rx="31" ry="37" transform="rotate(16 628 810)" />
      </svg:g>
    </svg:g>
    <svg:g
      class="taza__vapor"
      fill="none"
      stroke="#fffaf0"
      stroke-width="13"
      stroke-linecap="round"
    >
      <svg:path d="M520 690Q508 672 520 656T520 624" />
      <svg:path d="M556 688Q570 668 556 650T558 614" />
      <svg:path d="M592 690Q580 674 592 658T592 628" />
    </svg:g>
  `,
  styles: `
    /* A sip: the hands bring the cup up to her mouth and tip it towards her from its rim, so that
       the cup hides her mouth while she drinks; her arms bend from the shoulders to follow. Before,
       the whole drawing went up in one piece, shoulders and all, and read as a cup floating. */
    .taza__en-las-manos {
      transform-box: view-box;
      transform-origin: 500px 708px;
      transition: transform 0.65s cubic-bezier(0.45, 0, 0.25, 1);
    }
    :host(.taza--sorbo) .taza__en-las-manos {
      transform: translate(-10px, -88px) rotate(-22deg);
    }
    .taza__brazo {
      transition: d 0.65s cubic-bezier(0.45, 0, 0.25, 1);
    }
    :host(.taza--sorbo) .taza__brazo--l {
      d: path('M290 590Q318 770 508 716');
    }
    :host(.taza--sorbo) .taza__brazo--r {
      d: path('M826 640Q812 770 648 668');
    }
    .taza__vapor {
      transition: opacity 0.5s;
    }
    :host(.taza--sorbo) .taza__vapor {
      opacity: 0;
    }
    .taza__vapor > * {
      transform-box: fill-box;
      transform-origin: 50% 100%;
      animation: tz-vapor 3.2s ease-in-out infinite both;
    }
    .taza__vapor > :nth-child(2) {
      animation-delay: -1.1s;
    }
    .taza__vapor > :nth-child(3) {
      animation-delay: -2.2s;
    }
    @keyframes tz-vapor {
      0% {
        opacity: 0;
        transform: translateY(16px) scaleY(0.5);
      }
      45% {
        opacity: 0.6;
      }
      100% {
        opacity: 0;
        transform: translateY(-24px) scaleY(1.1) skewX(-8deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host * {
        animation: none !important;
        transition: none !important;
      }
    }
  `,
  host: { class: 'taza', '[class.taza--sorbo]': 'sorbo()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TazaComponent {
  /** She brings it to her mouth. */
  readonly sorbo = input(false);
  /** With marshmallows and a candy cane. */
  readonly navidad = input(false);
}
