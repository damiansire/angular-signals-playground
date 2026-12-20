import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Her Christmas hat, in her own units, tilted over the right side of her gem: straight up on its
 * point it reached her speech bubble.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appGorro]',
  template: `
    <svg:g transform="translate(640 262) rotate(19)">
      <svg:path
        d="M-160 4C-156 -84 -96 -160 8 -162C112 -164 196 -104 226 -4C206 -34 182 -44 158 -38L162 4Z"
        fill="#d3202c"
      />
      <svg:path d="M-160 4C-156 -84 -96 -160 8 -162C-62 -138 -104 -76 -104 4Z" fill="#f0473f" />
      <!-- Where the tip folds over and falls. -->
      <svg:path
        d="M70 -150C150 -130 204 -78 226 -4C206 -34 182 -44 158 -38C150 -84 122 -124 70 -150Z"
        fill="#a5121f"
      />
      <svg:g class="gorro__pompon">
        <svg:circle cx="230" cy="18" r="36" fill="#fffaf0" />
        <svg:path d="M262 2A36 36 0 0 1 204 43A44 44 0 0 0 262 2Z" fill="#e3d3dc" />
      </svg:g>
      <svg:path
        d="M-166 -28C-190 -30 -200 6 -184 26C-178 46 -150 50 -138 40C-118 54 -88 54 -74 42C-54 54 -24 54 -8 42C12 54 44 54 60 42C80 52 108 52 122 40C144 48 172 42 178 22C194 0 182 -32 158 -30C140 -42 112 -42 98 -32C78 -44 48 -44 32 -34C12 -46 -18 -44 -34 -34C-54 -44 -84 -44 -100 -32C-120 -42 -150 -40 -166 -28Z"
        fill="#fffaf0"
      />
      <svg:path
        d="M-184 26C-178 46 -150 50 -138 40C-118 54 -88 54 -74 42C-54 54 -24 54 -8 42C12 54 44 54 60 42C80 52 108 52 122 40C144 48 172 42 178 22C160 30 140 28 122 22C104 34 78 34 60 24C40 36 12 34 -8 24C-28 36 -56 34 -74 24C-92 36 -120 34 -138 24C-154 32 -172 32 -184 26Z"
        fill="#e3d3dc"
      />
    </svg:g>
  `,
  styles: `
    .gorro__pompon {
      transform-box: view-box;
      transform-origin: 214px -30px;
      animation: gorro-cuelga 2.6s ease-in-out infinite alternate;
    }
    @keyframes gorro-cuelga {
      from {
        transform: rotate(-5deg);
      }
      to {
        transform: rotate(6deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .gorro__pompon {
        animation: none;
      }
    }
  `,
  host: { class: 'gorro' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GorroComponent {}
