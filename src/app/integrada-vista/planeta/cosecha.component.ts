import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { Cultivo } from './rutina';

/**
 * One thing from the garden, centred at 0,0 and about 200 units tall: the same drawing in her hand,
 * in front of her mouth and in the basket.
 */
@Component({
  // An attribute on a `<g>`: an element of its own would not be drawn inside the SVG.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[appCosecha]',
  template: `
    @switch (appCosecha()) {
      @case ('zanahoria') {
        <svg:path
          d="M0 -48C-34 -80 -50 -96 -46 -128C-26 -118 -14 -100 -8 -82C-12 -108 -8 -134 6 -148C18 -128 16 -104 8 -82C18 -100 32 -114 52 -116C50 -90 28 -66 0 -48Z"
          fill="#4f9d5d"
        />
        <svg:path
          d="M-44 -44C-28 -66 28 -66 44 -44C50 10 22 78 0 108C-22 78 -50 10 -44 -44Z"
          fill="#f58a2c"
        />
        <svg:path
          d="M-30 -42C-18 -54 -2 -54 4 -48C-4 4 -8 50 -8 84C-28 50 -40 0 -30 -42Z"
          fill="#ffac5a"
        />
        <svg:path
          d="M10 -14H38M-34 14H-8M8 38H24"
          stroke="#d96f17"
          stroke-width="7"
          stroke-linecap="round"
        />
      }
      @case ('tomate') {
        <svg:ellipse cy="14" rx="84" ry="76" fill="#e2373f" />
        <svg:ellipse cx="-22" cy="0" rx="46" ry="44" fill="#f2605a" />
        <svg:ellipse cx="-40" cy="-16" rx="14" ry="10" fill="#ffc4b8" />
        <svg:path
          d="M0 -92V-58M0 -56C-20 -74 -44 -72 -58 -58C-38 -52 -22 -46 -12 -34C-8 -44 8 -44 12 -34C24 -46 40 -52 58 -58C44 -72 20 -74 0 -56Z"
          fill="#4f9d5d"
          stroke="#4f9d5d"
          stroke-width="10"
          stroke-linejoin="round"
        />
      }
      @case ('calabaza') {
        <svg:ellipse cx="-50" cy="16" rx="52" ry="66" fill="#e07a1f" />
        <svg:ellipse cx="50" cy="16" rx="52" ry="66" fill="#d06c18" />
        <svg:ellipse cy="16" rx="46" ry="72" fill="#f5953a" />
        <svg:ellipse cx="-14" cy="-10" rx="14" ry="34" fill="#ffb868" />
        <svg:path d="M-12 -52C-12 -78 -4 -88 18 -96L28 -78C14 -74 12 -66 12 -52Z" fill="#4c8a52" />
      }
      @case ('frutilla') {
        <svg:path
          d="M-66 -32C-50 -66 50 -66 66 -32C74 18 28 82 0 98C-28 82 -74 18 -66 -32Z"
          fill="#e8264f"
        />
        <svg:path
          d="M-48 -32C-36 -50 -10 -52 0 -46C-16 -6 -20 34 -14 70C-44 42 -60 4 -48 -32Z"
          fill="#f75a76"
        />
        <svg:path
          d="M-34 -8v8M-12 22v8M12 -14v8M34 6v8M6 52v8M-36 32v8"
          stroke="#ffe08a"
          stroke-width="8"
          stroke-linecap="round"
        />
        <svg:path
          d="M0 -88L-8 -54C-28 -68 -50 -62 -64 -44C-40 -40 -24 -34 0 -22C24 -34 40 -40 64 -44C50 -62 28 -68 8 -54Z"
          fill="#4f9d5d"
        />
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CosechaComponent {
  readonly appCosecha = input.required<Cultivo>();
}
