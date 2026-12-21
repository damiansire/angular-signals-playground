import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Her coffee pot, standing on 0,0 in units of the planet: the same on her volcano and in her hand when
 * she takes it in out of the snow. Its base is at y = -58, where the volcano's mouth is.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appCafetera]',
  template: `
    <svg:path d="M-15 -58L-12 -84H12L15 -58Z" fill="#4fb39b" />
    <svg:path d="M-11 -86L-16 -110H14L11 -86Z" fill="#62c4ad" />
    <svg:path d="M-16 -110L-24 -114L-14 -100Z" fill="#62c4ad" />
    <svg:path d="M-13 -87H13" stroke="#2f7d6b" stroke-width="5" stroke-linecap="round" />
    <svg:path d="M-15 -111Q0 -122 13 -111Z" fill="#4fb39b" />
    <svg:circle cy="-119" r="3.6" fill="#4c3d52" />
    <svg:path
      d="M14 -107Q28 -106 24 -90L21 -84"
      stroke="#4c3d52"
      stroke-width="5"
      stroke-linecap="round"
      fill="none"
    />
    <svg:path
      d="M-8 -104L-6 -91M-8 -78L-9 -64"
      stroke="#c4f0e4"
      stroke-width="3.5"
      stroke-linecap="round"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CafeteraComponent {}
