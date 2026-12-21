import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  afterRenderEffect,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { AFTER_RENDER_SYSTEM } from '../../after-render-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-after-render-effect',
  templateUrl: './after-render-effect.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent, FormField],
})
export class AfterRenderEffectComponent {
  protected readonly textos = {
    afterRenderEffectCorreDespues: $localize`afterRenderEffect() corre después del render: es el lugar para leer o medir el DOM real.`,
    editaElTexto: $localize`Edita el texto del campo.`,
    elAnchoSeMide: $localize`El ancho en píxeles se mide del elemento ya renderizado y se actualiza tras cada render.`,
    texto: $localize`Texto`,
    textoRenderizado: $localize`Texto renderizado (medido):`,
    anchoReal: partes($localize`Ancho real: ${HUECO}:ancho:`),
  };

  readonly closingSystem = AFTER_RENDER_SYSTEM;
  readonly text = signal($localize`Escribe algo y miro su ancho`);
  readonly textField = form(this.text);
  private readonly measured = viewChild.required<ElementRef<HTMLElement>>('measured');

  // Ancho REAL del texto ya renderizado: solo el DOM lo sabe, y un effect lo leería un render tarde.
  readonly widthPx = signal(0);

  constructor() {
    // Only the `read` phase: a single callback runs as `mixedReadWrite`, which Angular warns
    // against because it forces layout in the middle of everyone's writes.
    afterRenderEffect({
      read: () => {
        this.text(); // re-measure when the text changes
        const el = this.measured().nativeElement;
        this.widthPx.set(Math.round(el.getBoundingClientRect().width));
      },
    });
  }

  readonly lines: CodeLine[] = [
    { line: 'text = signal("...");', active: false },
    { line: 'measured = viewChild.required<ElementRef>("measured");', active: false },
    { line: '', active: false },
    { line: 'afterRenderEffect({', active: true },
    { line: $localize`  read: () => { // DESPUÉS del render`, active: true },
    { line: '    const el = this.measured().nativeElement;', active: true },
    { line: '    this.widthPx.set(el.getBoundingClientRect().width);', active: true },
    { line: '  },', active: true },
    { line: '});', active: true },
  ];
}
