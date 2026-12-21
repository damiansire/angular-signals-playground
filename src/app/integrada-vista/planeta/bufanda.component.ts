import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Her knitted scarf, to go out into the snow, in her own units. She has no body but her gem, and a
 * sweater would cover her face: the scarf goes round under her chin, along the lower edge of her
 * face, and its end hangs from the knot. In the red and white of her Christmas hat.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appBufanda]',
  template: `
    <svg:g class="bufanda__punta">
      <svg:path d="M548 772L626 780L640 948L560 956Z" fill="#d3202c" />
      <svg:path
        d="M553 820L631 818M557 872L635 874M561 920L638 920"
        stroke="#fffaf0"
        stroke-width="16"
      />
      <svg:path
        d="M560 956L566 992M580 954L586 990M600 952L606 988M620 950L626 986M640 948L644 980"
        stroke="#a5121f"
        stroke-width="10"
        stroke-linecap="round"
      />
    </svg:g>
    <svg:path
      d="M346 652C430 700 470 734 514 760C580 744 650 716 712 690C734 704 744 726 738 748C664 786 590 816 514 842C444 810 376 760 322 712C318 688 326 664 346 652Z"
      fill="#d3202c"
    />
    <svg:path
      d="M330 684C400 730 456 768 514 792C586 770 660 740 734 714M324 708C394 756 452 794 514 818C588 794 664 764 738 736"
      fill="none"
      stroke="#fffaf0"
      stroke-width="13"
    />
    <!-- The lower edge, in the shadow of her chin. -->
    <svg:path
      d="M322 712C376 760 444 810 514 842C590 816 664 786 738 748C740 764 730 778 714 786C650 812 584 838 514 862C442 832 370 782 318 734Z"
      fill="#a5121f"
    />
    <svg:ellipse cx="560" cy="790" rx="44" ry="36" fill="#b8162a" />
    <svg:path
      d="M528 776Q560 760 592 778"
      fill="none"
      stroke="#e8414a"
      stroke-width="9"
      stroke-linecap="round"
    />
  `,
  styles: `
    .bufanda__punta {
      transform-box: view-box;
      transform-origin: 560px 780px;
      animation: bufanda-flamea 1.8s ease-in-out infinite alternate;
    }
    @keyframes bufanda-flamea {
      from {
        transform: rotate(-4deg);
      }
      to {
        transform: rotate(7deg);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .bufanda__punta {
        animation: none;
      }
    }
  `,
  host: { class: 'bufanda' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BufandaComponent {}
