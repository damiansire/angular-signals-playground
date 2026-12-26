import { ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { OBRAS } from '../../libs/la-base';
import {
  PARTIDA_VACIA,
  conEstablecido,
  conViajePagado,
  saldoDe,
  type Partida,
} from '../../libs/partida';
import { BaseComponent, type SalidaDeLaBase } from '../base/base.component';
import { CinematicaComponent } from '../cinematicas/cinematica.component';
import { cinematicaDe } from '../cinematicas/cinematicas-datos';

/** The chapters whose trip leaves from the base: the one after each building. */
const DESTINOS: readonly number[] = OBRAS.map((o) => o.concepto + 2);

/** The saved game of who has just closed the chapter before this one, with everything solved. */
function partidaAlVolarA(capitulo: number): { readonly antes: Partida; readonly ahora: Partida } {
  let antes = PARTIDA_VACIA;
  let ahora = PARTIDA_VACIA;
  for (const { concepto, partes } of OBRAS) {
    if (concepto > capitulo - 2) break;
    antes = concepto === 0 ? ahora : conViajePagado(ahora, concepto + 1);
    ahora = antes;
    for (let pagina = 0; pagina < partes; pagina++) ahora = conEstablecido(ahora, concepto, pagina);
  }
  return { antes, ahora };
}

/**
 * The airfield: the base of a chapter and the trip that leaves from it, without playing up to there
 * (`/vuelo/2` to `/vuelo/4`, the chapter they fly to). As the screening room of the cinematics, it
 * does not touch the saved game.
 */
@Component({
  selector: 'app-vuelo-preview',
  imports: [BaseComponent, CinematicaComponent, RouterLink],
  template: `
    @for (i of [intento()]; track i) {
      @if (salida() === null) {
        <app-base
          [partida]="partida()"
          [concepto]="capitulo() - 2"
          [destino]="capitulo()"
          [vistas]="vistas()"
          (cambio)="partida.set($event)"
          (viajar)="salida.set($event)"
        />
      }
    }
    @if (salida() === 'boton' && cine(); as c) {
      <app-cinematica [cinematica]="c" [completo]="true" (termino)="salida.set('volando')" />
    }
    @if (salida() === 'volando') {
      <main class="pista">
        <h1>{{ textos.llegaste(capitulo()) }}</h1>
        <p>
          <button type="button" (click)="otraVez()">{{ textos.otraVez }}</button>
          <a [routerLink]="['/vuelo', otro()]" (click)="otraVez()">{{ textos.volarAl(otro()) }}</a>
        </p>
      </main>
    }
  `,
  styles: `
    .pista {
      min-height: 100vh;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 18px;
      background: #10123a;
      color: #efe6d6;
      font-family: system-ui, sans-serif;
      text-align: center;
    }
    h1 {
      margin: 0;
      font-size: 26px;
    }
    p {
      display: flex;
      gap: 12px;
      margin: 0;
    }
    button,
    a {
      padding: 12px 18px;
      border: 1px solid #f2c27a;
      border-radius: 999px;
      background: transparent;
      color: #f2c27a;
      font:
        600 16px/1.2 system-ui,
        sans-serif;
      text-decoration: none;
      cursor: pointer;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VueloPreviewComponent {
  protected readonly textos = {
    llegaste: (capitulo: number) => $localize`Aquí se abre el capítulo ${capitulo}:capitulo:`,
    otraVez: $localize`Otra vez`,
    volarAl: (capitulo: number) => $localize`Volar al capítulo ${capitulo}:capitulo:`,
  };
  private readonly ruta = inject(ActivatedRoute);
  protected readonly capitulo = toSignal(
    this.ruta.paramMap.pipe(
      map((p) => DESTINOS.find((d) => String(d) === p.get('capitulo')) ?? DESTINOS[0]),
    ),
    { initialValue: DESTINOS[0] },
  );
  protected readonly otro = computed(
    () => DESTINOS[(DESTINOS.indexOf(this.capitulo()) + 1) % DESTINOS.length],
  );
  private readonly alLlegar = computed(() => partidaAlVolarA(this.capitulo()));
  protected readonly partida = linkedSignal(() => this.alLlegar().ahora);
  protected readonly vistas = computed(() => saldoDe(this.alLlegar().antes));
  protected readonly cine = computed(() => cinematicaDe(this.capitulo()));
  protected readonly intento = linkedSignal(() => this.capitulo() * 100);
  protected readonly salida = linkedSignal<number, SalidaDeLaBase | null>({
    source: this.intento,
    computation: () => null,
  });

  protected otraVez(): void {
    this.intento.update((n) => n + 1);
  }
}
