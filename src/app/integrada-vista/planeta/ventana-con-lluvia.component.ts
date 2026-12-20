import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MascotaVivaComponent } from '../../components-draw/mascota-viva/mascota-viva.component';
import { azar } from '../../libs/azar';
import { sinMovimiento } from '../../libs/muelle';
import { ArbolitoComponent } from './arbolito.component';
import { CoronaComponent } from './corona.component';
import { FocoComponent } from './foco.component';
import { GorroComponent } from './gorro.component';
import {
  CABLE_DEL_ALERO,
  FOCOS_DEL_ALERO,
  NIEVE_DEL_ALERO,
  NIEVE_DEL_CANTERO,
} from './navidad-dibujo';
import { TazaComponent } from './taza.component';

/** Between one sip and the next she watches the rain. */
const MIRA_MS = 5200;
const SORBO_MS = 1700;

/**
 * Her window from close up while it rains or snows: Angie inside, warm, with a cup of coffee, watching
 * it fall. It opens as a circle from the window of the house, so it reads as getting closer to it.
 */
@Component({
  selector: 'app-ventana-con-lluvia',
  imports: [
    ArbolitoComponent,
    CoronaComponent,
    FocoComponent,
    GorroComponent,
    MascotaVivaComponent,
    TazaComponent,
  ],
  templateUrl: './ventana-con-lluvia.component.html',
  styleUrl: './ventana-con-lluvia.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.vl--se-va]': 'seVa()',
    '(animationend)': 'alTerminar($event)',
  },
})
export class VentanaConLluviaComponent {
  readonly deNoche = input(false);
  /** Dressed for Christmas. */
  readonly navidad = input(false);
  /** What falls is snow: it stays on the window instead of running down the glass. */
  readonly nieva = input(false);
  /** The camera goes back to the planet; `cerrada` says when it got there. */
  readonly seVa = input(false);
  readonly cerrada = output<void>();

  private readonly angie = viewChild.required(MascotaVivaComponent);
  protected readonly sorbo = signal(false);

  /** Still drops on the glass, and the ones that grow heavy and run down. */
  protected readonly gotas = Array.from({ length: 34 }, (_, i) => ({
    x: +(40 + azar(i + 3) * 580).toFixed(0),
    y: +(40 + azar(i + 61) * 580).toFixed(0),
    r: +(2.5 + azar(i + 97) * 5).toFixed(1),
  }));
  protected readonly corren = Array.from({ length: 9 }, (_, i) => ({
    x: +(70 + i * 62 + azar(i + 211) * 34).toFixed(0),
    dura: +(4.5 + azar(i + 223) * 5).toFixed(1),
    espera: +(-azar(i + 241) * 9).toFixed(1),
  }));
  protected readonly alero = Array.from({ length: 22 }, (_, i) => ({
    x: -1440 + i * 137 + Math.round(azar(i + 307) * 60),
    espera: +(-azar(i + 331) * 1.4).toFixed(2),
  }));
  protected readonly piedras = Array.from({ length: 30 }, (_, i) => ({
    x: Math.round(-1480 + azar(i + 401) * 2900),
    y: Math.round(-400 + azar(i + 433) * 1300),
    ancho: Math.round(70 + azar(i + 467) * 70),
  }));
  protected readonly cableDelAlero = CABLE_DEL_ALERO;
  protected readonly focosDelAlero = FOCOS_DEL_ALERO;
  protected readonly nieveDelAlero = NIEVE_DEL_ALERO;
  protected readonly nieveDelCantero = NIEVE_DEL_CANTERO;
  protected readonly flores = Array.from({ length: 13 }, (_, i) => ({
    x: -330 + i * 55,
    y: Math.round(-26 - azar(i + 503) * 34),
    color: ['#ff9fcf', '#ffd46a', '#ffffff', '#c9b6ff'][i % 4],
    enNavidad: i % 3 === 1 ? '#fffaf0' : '#d3202c',
  }));

  protected alTerminar(e: AnimationEvent): void {
    // Angular prefixes the names of the component's keyframes.
    if (e.animationName.endsWith('vl-aleja')) this.cerrada.emit();
  }

  constructor() {
    let timer: ReturnType<typeof setTimeout> | undefined;
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
    afterNextRender(() => {
      this.angie().expresar('nostalgia');
      if (sinMovimiento()) return;
      const beber = (): void => {
        this.sorbo.set(true);
        this.angie().expresar('silencio');
        timer = setTimeout(mirar, SORBO_MS);
      };
      let vez = 0;
      const mirar = (): void => {
        this.sorbo.set(false);
        // Lost in the rain, and every other time she lifts her eyes to you.
        this.angie().expresar(vez++ % 2 ? null : 'nostalgia');
        timer = setTimeout(beber, MIRA_MS);
      };
      timer = setTimeout(beber, MIRA_MS * 0.7);
    });
  }
}
