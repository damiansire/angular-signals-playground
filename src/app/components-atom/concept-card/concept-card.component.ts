import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';

/**
 * Opening the hint says so with a DOM event that bubbles: the journey sheet counts it (ADR 0035), and
 * the card does not need to know where it is shown.
 */
export const PISTA_ABIERTA = 'pista-abierta';

/**
 * Tarjeta didáctica reutilizable: explica de qué va una demo sin obligar a leer el código
 * (Concepto / Qué hacer / Qué observar). La cuenta la mascota: arranca oculta y el usuario la
 * abre tocando la mascota, para no tapar el ejemplo por default y sumar un gesto de descubrimiento.
 */
@Component({
  selector: 'app-concept-card',
  templateUrl: './concept-card.component.html',
  styleUrl: './concept-card.component.css',
  imports: [MascotaVivaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConceptCardComponent {
  protected readonly textos = {
    ocultarLaPista: $localize`Ocultar la pista de la mascota`,
    laMascotaTeDaUnaPista: $localize`La mascota te da una pista de este ejemplo`,
    tocame: $localize`tócame`,
    concepto: $localize`Concepto`,
    queHacer: $localize`Qué hacer`,
    queObservar: $localize`Qué observar`,
  };

  readonly concept = input.required<string>();
  readonly action = input<string>('');
  readonly observe = input<string>('');

  /** La pista arranca cerrada; se abre al tocar la mascota. */
  readonly open = signal(false);
  private readonly mascota = viewChild(MascotaVivaComponent);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  toggle(): void {
    this.open.update((v) => !v);
    if (this.open()) {
      this.host.nativeElement.dispatchEvent(new CustomEvent(PISTA_ABIERTA, { bubbles: true }));
    }
  }

  /** Con puntero, el toque ya lo resolvió la física de la mascota; con teclado, saluda. */
  protected alActivar(e: MouseEvent): void {
    if (e.detail === 0) this.mascota()?.saludar();
    this.toggle();
  }
}
