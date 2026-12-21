import {
  Component,
  effect,
  signal,
  ChangeDetectionStrategy,
  DestroyRef,
  ElementRef,
  inject,
} from '@angular/core';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { VariableBoxComponent } from '../../../../components-atom/variable-box/variable-box.component';
import { HistoryElement } from '../../../../components/component.interface';
import { DependenciesStatusComponent } from '../../../../components/dependencies-status/dependencies-status.component';
import { EventHistoryComponent } from '../../../../components/event-history/event-history.component';
import { CodeComponent } from '../../../../components-atom/code/code.component';
import { ConceptCardComponent } from '../../../../components-atom/concept-card/concept-card.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { EFFECT_READS_SYSTEM } from '../../effect-systems';
import { sinMovimiento } from '../../../../libs/muelle';

/** Tope del historial de eventos: Count1 late por un intervalo, así que sin límite la lista (y la
 *  altura de la card en la vista integrada) crecería sin fin. Mostramos la actividad reciente. */
const MAX_HISTORY = 4;

@Component({
  selector: 'app-effect',
  templateUrl: './effect.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    VariableBoxComponent,
    EventHistoryComponent,
    DependenciesStatusComponent,
    CodeComponent,
    ConceptCardComponent,
    ManipulableSystemComponent,
  ],
})
export class EffectComponent {
  protected readonly textos = {
    unEffectCorreLaPrimeraVez: $localize`Un effect() corre la primera vez y cada vez que cambia un signal que LEE.`,
    tocaCount2: $localize`Toca Count2. Count1 late solo con las animaciones activas.`,
    siCount1LateSolo: $localize`Si Count1 late solo, su effect corre igual: reacciona a cualquier cambio del signal, no solo a tus clicks.`,
    corridasDelEffect: $localize`Corridas del effect`,
    valor: $localize`Valor:`,
  };

  readonly closingSystem = EFFECT_READS_SYSTEM;
  readonly count = signal(0);
  readonly count2 = signal(0);
  readonly dependencies = ['count'];
  readonly dependencies2 = ['count2'];
  readonly appEventHistory = signal<HistoryElement[]>([]);
  constructor() {
    effect(() => {
      const trigger =
        this.count() === 0 ? $localize`effect(1) inicial` : $localize`effect(1) corrió`;
      this.registrarCorrida(trigger, this.count());
      // eslint-disable-next-line no-console -- demo didactica: refleja el console.log mostrado en pantalla
      console.log(`The current count is: ${this.count()}`);
    });
    effect(() => {
      const trigger =
        this.count2() === 0 ? $localize`effect(2) inicial` : $localize`effect(2) corrió`;
      this.registrarCorrida(trigger, this.count2());
      // eslint-disable-next-line no-console -- demo didactica: refleja el console.log mostrado en pantalla
      console.log(`The current count is: ${this.count2()}`);
    });

    // Vida autónoma: Count1 late solo (una fuente que cambia sin que el usuario toque nada), así se
    // ve a effect(1) reaccionar por su cuenta en vez de quedar el demo congelado esperando input.
    // Count2 queda manual como contraste ("este cambia solo, ese solo si vos lo tocás"). El intervalo
    // se limpia al destruir el componente y se pausa con prefers-reduced-motion (la vida se atenúa,
    // el demo sigue andando con clicks).
    //
    // El latido SOLO corre con la pantalla a la vista: tapada (un ancestro `inert`) o con la pausa de
    // la vida de fondo del recorrido (`.fondo-en-pausa`) no late. Es vida, igual que lo que apaga
    // reduced-motion, y cada latido deja "The current count is: N" en la consola.
    const host = inject(ElementRef).nativeElement as HTMLElement;
    // The preference is checked on every beat: read once at birth, changing it with the screen
    // open did not stop it.
    const beatId = setInterval(() => {
      if (sinMovimiento() || host.closest('[inert], .fondo-en-pausa')) return;
      this.count.update((c) => c + 1);
    }, 1300);
    inject(DestroyRef).onDestroy(() => clearInterval(beatId));
  }
  readonly lines: CodeLine[] = [
    { line: 'count = signal(0);', active: false },
    { line: 'count2 = signal(0);', active: false },
    { line: 'effect(() => {', active: false },
    {
      line: '  console.log(`The current count is: ${count()}`);',
      active: true,
    },
    { line: '});', active: false },
    { line: 'effect(() => {', active: false },
    {
      line: '  console.log(`The current count is: ${count2()}`);',
      active: true,
    },
    { line: '});', active: false },
  ];
  upCount() {
    this.count.update((currentCount: number) => currentCount + 1);
  }
  upCount2() {
    this.count2.update((currentCount: number) => currentCount + 1);
  }
  private registrarCorrida(trigger: string, newState: number) {
    const corrida = { date: new Date(), trigger, newState, isCountIncrement: false };
    // Count1 beats on its own, so an uncapped history would stretch the card forever: in a live
    // demo only the recent activity matters.
    this.appEventHistory.update((previas) => [...previas, corrida].slice(-MAX_HISTORY));
  }
}
