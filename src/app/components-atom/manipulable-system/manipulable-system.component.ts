import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  InjectionToken,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  act,
  Health,
  healthOf,
  ManipulableChallenge,
  readings,
  SISTEMA_ESTABLECIDO,
  startOf,
  SystemState,
  turn,
} from '../../libs/manipulable-challenge';
import { tokensDeCodigo } from '../../libs/resaltado-de-codigo';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';

/**
 * Si Angie puede dar la pista al fallar. Quien monta pantallas enteras en un lugar de la historia
 * donde ella todavía no interviene (el manual de a bordo del prólogo) lo provee en `false`: los
 * desafíos de esas pantallas vienen adentro y no se les puede pasar `[ayuda]`.
 */
export const AYUDA_DE_ANGIE = new InjectionToken<boolean>('AYUDA_DE_ANGIE', {
  providedIn: 'root',
  factory: () => true,
});

/**
 * Cierre de un sub-nivel donde el código ES el control: el bloque arranca averiado, el usuario mueve
 * la parte que se puede mover, y la lectura del sistema contesta. No hay opciones enumeradas, ni
 * razón escrita, ni cartel de acierto: si el sistema quedó sano se ve en los números, y darse cuenta
 * solo es el punto.
 */
@Component({
  selector: 'app-manipulable-system',
  imports: [MascotaVivaComponent],
  templateUrl: './manipulable-system.component.html',
  styleUrl: './manipulable-system.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ManipulableSystemComponent {
  readonly system = input.required<ManipulableChallenge>();
  /**
   * La pista al fallar la da Angie. En el prólogo todavía no puede intervenir (docs/historia), así
   * que ahí el desafío se juega sin ella.
   */
  readonly ayuda = input(inject(AYUDA_DE_ANGIE));
  /**
   * Suelto, sin card que lo cierre (el minijuego del prólogo), la barra es un banco de prueba: las
   * lecturas en su franja y la acción como el botón principal, que es el paso que confirma.
   */
  readonly banco = input(false);
  /**
   * Opens already run once with the broken code, so the readings show the real failure. In the
   * prologue minigame a gauge at 0 next to a goal of "agua 0" read as already won.
   */
  readonly arrancaCorrido = input(false);
  /**
   * Whether the action is the next step. On the bench it stays the dark main button; while the
   * code is still the one that just failed, the next step is changing it, so it steps back.
   */
  readonly accionDestacada = input(true);
  /**
   * Cada toque, con el estado que dejó. Quien muestra el desafío afuera de una card (el minijuego del
   * prólogo) arma con esto su propia ayuda: qué hizo el operador elegido.
   */
  readonly corrida = output<{ estado: SystemState; salud: Health }>();

  /** Arranca averiado, y vuelve a arrancar si se monta otro sistema en el mismo lugar. */
  private readonly state = linkedSignal(() => {
    const inicio = startOf(this.system());
    return this.arrancaCorrido() ? act(this.system(), inicio) : inicio;
  });

  /**
   * La sangría viaja aparte del cuerpo: si entra adentro del botón, el subrayado de la perilla
   * arranca en el margen y la línea entera se lee como un divisor en vez de como algo tocable.
   */
  readonly lines = computed(() =>
    this.system()
      .code(this.state().knobs)
      .map((line) => {
        const body = line.text.trimStart();
        return {
          ...line,
          indent: line.text.slice(0, line.text.length - body.length),
          body,
          tokens: tokensDeCodigo(body),
        };
      }),
  );
  readonly gauges = computed(() => readings(this.system(), this.state()));
  /**
   * Tres tonos y ninguna palabra: una corrida sin accionar se pintaba de averiada aunque el número
   * a la vista fuera el sano, y acusaba de roto a un código que todavía ni corrió.
   */
  readonly health = computed(() => healthOf(this.system(), this.state()));
  readonly healthy = computed(() => this.health() === 'healthy');

  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  press(): void {
    this.settle(() => act(this.system(), this.state()));
  }

  move(knobId: string): void {
    this.settle(() => turn(this.system(), this.state(), knobId));
  }

  /**
   * Deja la perilla en una posición. Quien muestra las opciones aparte (el minijuego del prólogo
   * lista sus tres operadores) elige así sin hacer girar la perilla a mano. Gira lo que haga falta,
   * así la corrida arranca de cero igual que con la perilla.
   */
  fijar(knobId: string, posicion: number): void {
    const knob = this.system().knobs.find((k) => k.id === knobId);
    if (!knob || this.state().knobs[knobId] === posicion) return;
    this.settle(() => {
      let s = this.state();
      for (let i = 0; i < knob.positions && s.knobs[knobId] !== posicion; i++) {
        s = turn(this.system(), s, knobId);
      }
      return s;
    });
  }

  /**
   * When it turns healthy it says so with a DOM event (`sistema-establecido`), only on the
   * transition and not on every tap: the journey sheet and the operators minigame listen to it.
   */
  private settle(next: () => SystemState): void {
    const wasHealthy = this.healthy();
    this.state.set(next());
    this.corrida.emit({ estado: this.state(), salud: this.health() });
    if (!wasHealthy && this.healthy()) {
      this.host.nativeElement.dispatchEvent(
        new CustomEvent(SISTEMA_ESTABLECIDO, { bubbles: true }),
      );
    }
  }

  /** Quien ve la pantalla lee la perilla del código; esto es para quien la escucha. */
  knobLabel(knobId: string): string {
    return this.system().knobs.find((knob) => knob.id === knobId)?.label ?? '';
  }

  /**
   * The accessible name starts with the code on screen, so whoever speaks to the page can say what
   * they see (WCAG 2.5.3, label in name); the purpose of the knob follows for whoever listens.
   */
  knobName(body: string, knobId: string): string {
    const label = this.knobLabel(knobId);
    return label ? `${body}: ${label}` : body;
  }
}
