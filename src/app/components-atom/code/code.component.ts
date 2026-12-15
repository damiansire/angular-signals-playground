import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CodeLine } from '../component-atom.interface';
import { conCortes } from '../../libs/cortes-de-codigo';
import { TailwindTextSize } from '../../interfaces/tailwind-css.interface';

/** A snippet that is read, not touched: no row is a control, so none is focusable. */
@Component({
  selector: 'app-code',
  imports: [],
  templateUrl: './code.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './code.component.css',
})
export class CodeComponent {
  readonly textSize = input<TailwindTextSize>('text-2xl');
  readonly lines = input<readonly CodeLine[]>([]);

  lineClasses(item: CodeLine): string {
    return `${this.textSize()}${item.active ? ' renglon--activo' : ''}`;
  }

  /**
   * How many spaces open the row. Shown narrow, a long row's continuation is indented from there
   * (`--sangria`): with a fixed indent the second half of an indented row started left of its
   * beginning and read as a closing brace.
   */
  sangria(item: CodeLine): number {
    return item.line.length - item.line.trimStart().length;
  }

  /**
   * The row with its indent in non-breaking spaces. With plain spaces, wrapping narrow broke right
   * after the indent and left an empty row above the code.
   */
  renglon(item: CodeLine): string {
    const n = this.sangria(item);
    return ' '.repeat(n) + item.line.slice(n);
  }

  /**
   * The row ready for `[innerHTML]`: escaped, with break points after `.`, `(` and `=` so it wraps
   * where it reads well and not mid-identifier. An empty row keeps one space to keep its height.
   */
  renglonHtml(item: CodeLine): string {
    const texto = this.renglon(item);
    return texto === '' ? ' ' : conCortes(texto);
  }
}
