import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The star Angie is when she rises as light: up out of the sky, or down onto the planet a little
 * further on. In the units of the planet's scene (`--u`, `--suelo`), from the middle of her body.
 */
@Component({
  selector: 'app-estrella-de-angie',
  template: '',
  styles: `
    /* The star she is: a white core with her pink around it, and its tail behind. */
    :host {
      position: absolute;
      left: calc(50% - 18 * var(--u));
      top: calc(45% - 18 * var(--u));
      width: calc(36 * var(--u));
      height: calc(36 * var(--u));
      border-radius: 50%;
      background: radial-gradient(#fff 0 30%, #ffd2ec 45%, rgba(255, 95, 168, 0) 72%);
      box-shadow: 0 0 calc(40 * var(--u)) calc(14 * var(--u)) rgba(255, 140, 200, 0.55);
    }
    :host::after {
      content: '';
      position: absolute;
      left: 30%;
      width: 40%;
      height: calc(260 * var(--u));
      border-radius: 999px;
      background: linear-gradient(rgba(255, 210, 236, 0.9), rgba(255, 140, 200, 0));
    }
    :host(.estrella--sube) {
      animation: estrella-sube 0.95s cubic-bezier(0.5, 0, 0.9, 0.6) both;
    }
    /* Going up its tail hangs below it; coming down, above. */
    :host(.estrella--sube)::after {
      top: 60%;
    }
    :host(.estrella--baja)::after {
      bottom: 60%;
      transform: scaleY(-1);
    }
    :host(.estrella--baja) {
      animation: estrella-baja 0.8s cubic-bezier(0.3, 0.4, 0.6, 1) both;
    }
    @keyframes estrella-sube {
      to {
        transform: translateY(calc(-1 * var(--suelo) - 400 * var(--u)));
      }
    }
    @keyframes estrella-baja {
      from {
        transform: translateY(calc(-1 * var(--suelo) - 400 * var(--u)));
      }
      85% {
        opacity: 1;
      }
      to {
        opacity: 0;
        transform: scale(2.4);
      }
    }
  `,
  host: { '[class]': "'estrella--' + va()", 'aria-hidden': 'true' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstrellaDeAngieComponent {
  readonly va = input.required<'sube' | 'baja'>();
}
