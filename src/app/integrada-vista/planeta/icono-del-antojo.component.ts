import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Antojo } from './rutina';

/** The drawing of each thing she can be asked for: on its button, and in her list while it waits. */
@Component({
  // An attribute on an `<svg>`: so it takes the size and the colour of whoever uses it.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'svg[appIconoDelAntojo]',
  template: `
    @switch (cual()) {
      @case ('cafe') {
        <svg:path d="M4.5 9.5h11v5.2a4.3 4.3 0 0 1-4.3 4.3H8.8a4.3 4.3 0 0 1-4.3-4.3z" />
        <svg:path
          d="M15.5 11.2h1.6a2.4 2.4 0 0 1 0 4.8h-1.8M8 3.2c-.9.9.9 1.9 0 3.6M11.8 3.2c-.9.9.9 1.9 0 3.6"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        />
      }
      @case ('vuelta') {
        <svg:circle cx="12" cy="13" r="5" />
        <svg:path
          d="M3.6 12.4A8.5 8.5 0 0 1 19 7.4M19.6 3.6v4.2h-4.2"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      }
      @case ('bailar') {
        <svg:path
          d="M10 17.5V5.5l8-2v11"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linejoin="round"
        />
        <svg:ellipse cx="7.5" cy="17.5" rx="3" ry="2.4" />
        <svg:ellipse cx="15.5" cy="14.5" rx="3" ry="2.4" />
        <svg:path
          d="M3 6.5 5 8.5M3.5 11.5h2.4"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      }
      @case ('pasear') {
        <svg:path
          d="M2.5 11.5a9.5 8 0 0 1 19 0c-1.1-.9-2.1-.9-3.2 0-1-.9-2.1-.9-3.2 0-1-.9-2.2-.9-3.2 0-1-.9-2.1-.9-3.2 0-1-.9-2.1-.9-3.2 0z"
        />
        <svg:path
          d="M12 11.5v6.6a2 2 0 0 1-4 0"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      }
      @case ('charco') {
        <svg:ellipse cx="12" cy="18.6" rx="9.5" ry="2.6" />
        <svg:path
          d="M12 14.2V9.6M7.6 15 5 11.4M16.4 15 19 11.4M12 6.4v-.2M3.6 9.4l-.1-.1M20.4 9.4l.1-.1"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      }
      @case ('ascender') {
        <svg:path d="M12 9.2l1.5 3.4 3.7.4-2.8 2.5.8 3.6-3.2-1.9-3.2 1.9.8-3.6-2.8-2.5 3.7-.4z" />
        <svg:path
          d="M12 6.4V2.6M8.4 7.6 6.6 4.6M15.6 7.6l1.8-3"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        />
      }
      @case ('bolas') {
        <svg:circle cx="16.5" cy="9" r="4.2" />
        <svg:circle cx="7" cy="17" r="3.6" />
        <svg:path
          d="M3 8.6h5.4M4.4 5.4h4.2M10.5 4.2 12.6 6"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      }
      @case ('patinar') {
        <svg:path d="M7 3.5h5v6.2l5.4 2.2A2.6 2.6 0 0 1 19 14.3v2.2H7z" />
        <svg:path
          d="M4 20h16.2M9 16.5V20M16.5 16.5V20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.9"
          stroke-linecap="round"
        />
      }
      @case ('muneco') {
        <svg:circle cx="12" cy="7.6" r="3.6" />
        <svg:circle cx="12" cy="16" r="5.4" />
        <svg:path
          d="M6.5 12.5 3.5 10M17.5 12.5l3-2.5"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      }
    }
  `,
  host: { viewBox: '0 0 24 24', 'aria-hidden': 'true' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconoDelAntojoComponent {
  readonly cual = input.required<Antojo>({ alias: 'appIconoDelAntojo' });
}
