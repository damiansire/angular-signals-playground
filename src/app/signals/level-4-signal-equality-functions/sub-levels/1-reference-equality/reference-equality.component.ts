import { Component, ChangeDetectionStrategy, computed, effect, signal } from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { REFERENCE_EQUALITY_SYSTEM } from '../../equality-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-reference-equality',
  templateUrl: './reference-equality.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ColumnAndCodeLayoutComponent, ManipulableSystemComponent],
})
export class ReferenceEqualityComponent {
  protected readonly textos = {
    porDefectoCompara: $localize`Por defecto un signal usa Object.is: compara por referencia, no por contenido.`,
    pruebaLosTresBotones: $localize`Prueba los tres botones y mira el contador de notificaciones.`,
    unObjetoNuevoNotifica: $localize`Un objeto NUEVO con el mismo contenido igual notifica; la misma referencia no.`,
    notificaciones: partes($localize`Notificaciones: ${HUECO}:cuantas:`),
    mismoContenido: $localize`Mismo contenido (objeto nuevo) → notifica`,
    mismaReferencia: $localize`Misma referencia → NO notifica`,
    cambiarNombre: $localize`Cambiar nombre → notifica`,
  };

  readonly closingSystem = REFERENCE_EQUALITY_SYSTEM;
  // Igualdad por defecto: Object.is (por referencia).
  readonly user = signal({ name: 'Ada' });

  // Contamos las notificaciones observando el signal con un effect.
  private readonly runs = signal(0);
  readonly notifications = computed(() => Math.max(0, this.runs() - 1));

  constructor() {
    effect(() => {
      this.user(); // se suscribe: el effect corre cada vez que `user` NOTIFICA
      this.runs.update((n) => n + 1);
    });
  }

  // Mismo contenido pero objeto NUEVO -> referencia distinta -> notifica.
  setSameContent() {
    this.user.set({ name: this.user().name });
  }

  // Exactamente el mismo objeto -> misma referencia -> NO notifica.
  setSameReference() {
    this.user.set(this.user());
  }

  setOtherName() {
    this.user.set({ name: this.user().name === 'Ada' ? 'Grace' : 'Ada' });
  }

  readonly lines: CodeLine[] = [
    { line: "user = signal({ name: 'Ada' });", active: false },
    { line: '', active: false },
    { line: $localize`// Object.is compara por referencia:`, active: true },
    { line: $localize`user.set({ name: 'Ada' });  // objeto nuevo -> NOTIFICA`, active: true },
    { line: $localize`user.set(user());           // misma ref  -> no notifica`, active: true },
  ];
}
