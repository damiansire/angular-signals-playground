import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * The crew's place on the page, with the height its drawing will have. The ships come in their own
 * chunk, with GSAP, and nothing may move when they arrive: whatever goes in here, the box keeps its
 * height. That includes the frame between the crew being mounted and being drawn, when its svg is
 * still 150 px high. The proportions are the ones `TripulacionComponent` picks for each width
 * (`DISPOSICIONES`), and importing them would bring GSAP: a test compares the two.
 */
@Component({
  selector: 'app-lugar-de-la-tripulacion',
  template: `<div class="caja">
    <div class="adentro"><ng-content /></div>
  </div>`,
  styles: `
    :host {
      display: block;
      container-type: inline-size;
    }
    .caja {
      position: relative;
      aspect-ratio: 800 / 260;
    }
    .adentro {
      position: absolute;
      inset: 0;
    }
    @container (min-width: 400px) {
      .caja {
        aspect-ratio: 1000 / 200;
      }
    }
    @container (min-width: 1000px) {
      .caja {
        aspect-ratio: 1600 / 190;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LugarDeLaTripulacionComponent {}
