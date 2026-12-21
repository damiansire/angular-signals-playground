import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Where the game's code lives: the page of `git remote get-url origin`. */
export const REPOSITORIO = 'https://github.com/damiansire/angular-signals-adventure';

/**
 * The game's code, from its start screen: a quiet pill in the corner across from the speaker, drawn
 * like it. Its own component because the start screen's styles are at their budget. Once a side is
 * chosen it fades with the menu, and `inert` keeps it out of the Tab order meanwhile.
 */
@Component({
  selector: 'app-enlace-al-codigo',
  template: `
    <a
      [href]="repositorio"
      target="_blank"
      rel="noopener"
      [attr.aria-label]="texto"
      [title]="texto"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
        />
      </svg>
    </a>
  `,
  styles: `
    :host {
      position: absolute;
      bottom: max(14px, 24 * var(--u));
      right: max(14px, 24 * var(--u));
      transition: opacity 0.25s ease-in;
    }
    :host(.oculto) {
      opacity: 0;
      pointer-events: none;
    }
    /* A short phone, standing or lying down: the menu, with a saved game, reaches the bottom edge.
       Under the speaker, then. */
    @container ((max-aspect-ratio: 3 / 2) and (max-height: 759px)) or (max-height: 479px) {
      :host {
        bottom: auto;
        top: calc(max(14px, 24 * var(--u)) + 56px);
      }
    }
    a {
      display: block;
      width: 46px;
      height: 46px;
      padding: 12px;
      border-radius: 23px;
      background: rgba(20, 18, 60, 0.55);
      color: #d9cff7;
      transition: color 0.2s ease-out;
    }
    a:hover {
      color: #ffd46a;
    }
    a:focus-visible {
      outline: 3px solid #fffaf0;
      outline-offset: 2px;
    }
    svg {
      display: block;
      fill: currentColor;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.oculto]': 'oculto()',
    '[inert]': 'oculto()',
  },
})
export class EnlaceAlCodigoComponent {
  readonly oculto = input(false);
  protected readonly repositorio = REPOSITORIO;
  protected readonly texto = $localize`Código en GitHub`;
}
