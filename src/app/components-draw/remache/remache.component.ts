import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

/** Each drawing clips its eyelids with its own `clipPath`: two Remaches on screen must not share ids. */
let siguiente = 0;

/**
 * Remache, the old cargo ship stranded in Signal Space (H15): boxy, patched and riveted, with heavy
 * eyelids and a bent antenna. She faces left, toward where the crew comes from. Only draws: whoever
 * shows her decides when she wakes up (`despierta`) and the scene moves her.
 *
 * The styles go unencapsulated, all under `rem-`, so a scene can drive her parts from its beats (the
 * lids, the antenna's bulb, the smoke).
 */
@Component({
  selector: 'app-remache',
  template: `
    <svg
      class="rem"
      [class.rem--despierta]="despierta()"
      [attr.viewBox]="retrato() ? '-114 -66 88 74' : '-132 -92 270 150'"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          [attr.id]="id + '-casco'"
          x1="0"
          y1="-40"
          x2="0"
          y2="44"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stop-color="#f4cf7e" />
          <stop offset="0.55" stop-color="#d99a45" />
          <stop offset="1" stop-color="#8f5328" />
        </linearGradient>
        <linearGradient [attr.id]="id + '-vidrio'" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#e3f1e8" />
          <stop offset="0.5" stop-color="#8fb3b0" />
          <stop offset="1" stop-color="#456b73" />
        </linearGradient>
        <clipPath [attr.id]="id + '-ojo-cerca'">
          <ellipse cx="-80" cy="-31" rx="7.2" ry="8" />
        </clipPath>
        <clipPath [attr.id]="id + '-ojo-lejos'">
          <ellipse cx="-62" cy="-32" rx="5.4" ry="6.2" />
        </clipPath>
      </defs>

      @if (!retrato()) {
        <g class="rem__humo">
          <circle cx="122" cy="-34" r="9" />
          <circle cx="132" cy="-54" r="12" />
          <circle cx="124" cy="-76" r="8" />
        </g>
        <!-- The engine, cold for years: no flame. -->
        <path class="rem__tinta" d="M106 -16L126 -22L126 28L106 22Z" fill="#4a3d58" />
        <!-- The container on her back: she still carries cargo. -->
        <rect class="rem__tinta" x="22" y="-58" width="58" height="22" rx="4" fill="#c97c3a" />
        <path d="M36 -58V-36M51 -58V-36M66 -58V-36" stroke="#8f5328" stroke-width="2" />
      }

      <!-- The hull. -->
      <path
        class="rem__tinta"
        d="M-110 12C-112 -10-100 -28-76 -34L62 -40C88 -41 104 -30 106 -10L108 22C108 36 98 44 82 44L-76 44C-98 44-109 32-110 12Z"
        [attr.fill]="'url(#' + id + '-casco)'"
      />
      <path
        d="M-110 12C-106 30-94 44-76 44L82 44C98 44 108 36 108 22L108 14C100 26 80 30 60 30L-72 30C-92 30-106 24-110 12Z"
        fill="rgba(25,8,40,.26)"
      />
      <!-- Her old paint, a teal stripe chipped where the patch went on. -->
      <path d="M-106 2L106 -5L107 6L-107 13Z" fill="#5fae9f" opacity="0.9" />
      <path d="M8 -1L22 -2L19 10L6 11Z" fill="#d99a45" />
      <path
        d="M-84 -27C-50 -34 20 -38 70 -36"
        fill="none"
        stroke="#fff"
        stroke-opacity="0.5"
        stroke-width="3"
        stroke-linecap="round"
      />
      <!-- Seams and rivets: her name. -->
      <path d="M-24 -36V44M40 -39V44" stroke="#8f5328" stroke-width="2" />
      <g class="rem__remaches">
        @for (r of remaches; track $index) {
          <circle [attr.cx]="r[0]" [attr.cy]="r[1]" r="2.1" />
        }
      </g>
      <!-- A patch over an old crash, held by four rivets. -->
      <g transform="translate(70 16) rotate(8)">
        <rect class="rem__tinta" x="-15" y="-11" width="30" height="22" rx="3" fill="#a9b6b5" />
        <g class="rem__remaches">
          <circle cx="-10" cy="-6" r="2" />
          <circle cx="10" cy="-6" r="2" />
          <circle cx="-10" cy="6" r="2" />
          <circle cx="10" cy="6" r="2" />
        </g>
      </g>
      <!-- A strip of tape on the nose: whatever was at hand. -->
      <g transform="translate(-78 24) rotate(-18)">
        <rect class="rem__tinta" x="-17" y="-5" width="34" height="10" rx="2" fill="#f3e6c4" />
        <path d="M-10 -5V5M0 -5V5M10 -5V5" stroke="#cdbd96" stroke-width="1.5" />
      </g>
      @for (x of [-44, -30]; track x) {
        <circle class="rem__tinta" [attr.cx]="x" cy="16" r="4.4" fill="#e6c98a" />
      }

      <!-- The antenna, bent by the crash. Its bulb lights up when she wakes. -->
      <path
        d="M-4 -38Q2 -52-4 -60Q-10 -66-17 -62"
        fill="none"
        stroke="#2b1b33"
        stroke-width="4.4"
        stroke-linecap="round"
      />
      <path
        d="M-4 -38Q2 -52-4 -60Q-10 -66-17 -62"
        fill="none"
        stroke="#d99a45"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle class="rem__tinta rem__foco" cx="-18" cy="-61" r="4.8" />

      <!-- The cabin, with heavy-lidded eyes: she slept for years. -->
      <ellipse
        class="rem__tinta"
        cx="-70"
        cy="-30"
        rx="30"
        ry="18"
        [attr.fill]="'url(#' + id + '-vidrio)'"
      />
      <g [attr.clip-path]="'url(#' + id + '-ojo-lejos)'">
        <ellipse cx="-62" cy="-32" rx="5.4" ry="6.2" fill="#fffaf2" />
        <circle class="rem__pupila" cx="-63.5" cy="-31" r="3" fill="#2b1b33" />
        <rect class="rem__parpado" x="-70" y="-40" width="16" height="9" fill="#d99a45" />
      </g>
      <ellipse cx="-62" cy="-32" rx="5.4" ry="6.2" fill="none" stroke="#2b1b33" stroke-width="1" />
      <g [attr.clip-path]="'url(#' + id + '-ojo-cerca)'">
        <ellipse cx="-80" cy="-31" rx="7.2" ry="8" fill="#fffaf2" />
        <circle class="rem__pupila" cx="-82" cy="-30" r="3.8" fill="#2b1b33" />
        <circle cx="-83.2" cy="-31.6" r="1.2" fill="#fff" />
        <rect class="rem__parpado" x="-90" y="-41" width="20" height="10" fill="#d99a45" />
      </g>
      <ellipse cx="-80" cy="-31" rx="7.2" ry="8" fill="none" stroke="#2b1b33" stroke-width="1" />
      <path
        class="rem__ceja"
        d="M-88 -42Q-80 -46-72 -42M-67 -42Q-61 -45-56 -41"
        fill="none"
        stroke="#e9e1d4"
        stroke-width="3.2"
        stroke-linecap="round"
      />
      <path
        d="M-91 -40C-84 -47-64 -48-50 -41"
        fill="none"
        stroke="#fff"
        stroke-opacity="0.55"
        stroke-width="2.6"
        stroke-linecap="round"
      />
    </svg>
  `,
  styles: `
    app-remache {
      display: block;
    }
    .rem {
      display: block;
      width: 100%;
      height: auto;
      overflow: visible;
    }
    .rem__tinta {
      stroke: #2b1b33;
      stroke-width: 2.2;
      stroke-linejoin: round;
    }
    .rem__remaches circle {
      fill: #f7dfa6;
      stroke: #6e3f22;
      stroke-width: 1;
    }
    .rem__foco {
      fill: #8b7d6b;
      transition: fill 400ms ease-out;
    }
    .rem--despierta .rem__foco {
      fill: #ffd27a;
    }
    /* Asleep, the lids cover most of the eye; awake they rise to a tired half. */
    .rem__parpado {
      translate: 0 5px;
      transition: translate 520ms cubic-bezier(0.3, 1.4, 0.5, 1);
    }
    .rem--despierta .rem__parpado {
      translate: 0 0;
    }
    .rem__ceja {
      transition: translate 520ms ease-out;
      translate: 0 2px;
    }
    .rem--despierta .rem__ceja {
      translate: 0 -1px;
    }
    .rem__humo circle {
      fill: #b9ada6;
      opacity: 0.55;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemacheComponent {
  /** Only the cabin and the nose: for the face in a dialogue box. */
  readonly retrato = input(false);
  readonly despierta = input(true);

  protected readonly id = `remache-${++siguiente}`;
  protected readonly remaches: readonly (readonly [number, number])[] = [
    ...[-60, -44, -8, 8, 24, 56, 74, 90].map(
      (x) => [x, x < 40 ? -35 - (x + 60) * 0.025 : -38] as const,
    ),
    ...[-26, -10, 6, 22, 38].map((y) => [-24, y] as const),
    ...[-28, -12, 22, 38].map((y) => [40, y] as const),
  ];
}
