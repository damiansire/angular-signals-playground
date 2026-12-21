import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { CinematicaComponent } from './cinematica.component';
import { CAPITULO_FINAL, CAPITULO_REVELACION, EPILOGO } from './cinematica-guion';
import { CINEMATICAS, cinematicaDe } from './cinematicas-datos';

/**
 * Sala de proyección: reproduce la cinemática de un capítulo sin tener que recorrer el juego hasta
 * ahí (`/cine/6`, `/cine/12?completo=0` para la variante incompleta del final, `/cine/14` y
 * `/cine/15` para el epílogo, y `?cuadro=<beat>`
 * para congelar un fotograma). Sirve para escribir y revisar escenas, y no toca la partida
 * guardada: mirar acá no marca nada como visto.
 */
@Component({
  selector: 'app-cine-preview',
  imports: [CinematicaComponent, RouterLink],
  template: `
    @if (cine(); as c) {
      @if (jugando()) {
        <app-cinematica
          [cinematica]="c"
          [completo]="completo()"
          [fotograma]="cuadro()"
          [establecidos]="establecidos()"
          (termino)="jugando.set(false)"
        />
      }
    }
    <main class="sala">
      <h1 class="sala__titulo">
        {{
          cine() ? textos.capituloYTitulo(cine()!.capitulo, cine()!.titulo) : textos.noHayCinematica
        }}
      </h1>
      <button class="sala__repetir" type="button" (click)="jugando.set(true)" [disabled]="!cine()">
        {{ textos.reproducir }}
      </button>
      <nav class="sala__capitulos" [attr.aria-label]="textos.capitulos">
        @for (c of capitulos; track c) {
          <a [routerLink]="['/cine', c]" [class.actual]="c === numero()">{{ rotuloDe(c) }}</a>
        }
      </nav>
    </main>
  `,
  styles: `
    .sala {
      min-height: 100vh;
      display: grid;
      place-content: center;
      justify-items: center;
      gap: 18px;
      background: #f5f0e2;
      color: #201d16;
      font-family: system-ui, sans-serif;
    }
    .sala__titulo {
      margin: 0;
      font:
        500 26px/1.2 Georgia,
        serif;
    }
    .sala__repetir,
    .sala__capitulos a {
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid #d3cab6;
      background: #fffdf6;
      color: #2d281f;
      text-decoration: none;
      cursor: pointer;
    }
    .sala__capitulos {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
    }
    .sala__capitulos a.actual {
      background: #201d16;
      color: #fff;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CinePreviewComponent {
  protected readonly textos = {
    capituloYTitulo: (capitulo: number, titulo: string) =>
      $localize`Capítulo ${capitulo}:capitulo: · ${titulo}:titulo:`,
    noHayCinematica: $localize`No hay cinemática`,
    reproducir: $localize`▶ Reproducir`,
    capitulos: $localize`Capítulos`,
    final: $localize`Final`,
    revelacion: $localize`Revelación`,
    epilogo: (numero: number) => $localize`Epílogo ${numero}:numero:`,
  };
  private readonly ruta = inject(ActivatedRoute);

  /** In play order, as the list has them: the revelation before the ending, the epilogue after. */
  protected readonly capitulos = CINEMATICAS.map((c) => c.capitulo);
  protected readonly numero = toSignal(
    this.ruta.paramMap.pipe(map((p) => Number(p.get('capitulo')))),
    { initialValue: NaN },
  );
  protected readonly completo = toSignal(
    this.ruta.queryParamMap.pipe(map((q) => q.get('completo') !== '0')),
    { initialValue: true },
  );
  /** `?cuadro=<beat>` congela la escena en ese beat (ver `fotograma` en el reproductor). */
  protected readonly cuadro = toSignal(this.ruta.queryParamMap.pipe(map((q) => q.get('cuadro'))), {
    initialValue: null,
  });
  /**
   * `?est=0,1,4` simula qué capítulos estableció el jugador (para el final). Sin el parámetro: todos
   * en la variante completa, y los pares en la incompleta.
   */
  protected readonly establecidos = toSignal(
    this.ruta.queryParamMap.pipe(
      map((q) => {
        const est = q.get('est');
        if (est !== null) return est.split(',').filter(Boolean).map(Number);
        const todos = Array.from({ length: CAPITULO_FINAL }, (_, i) => i);
        return q.get('completo') === '0' ? todos.filter((i) => i % 2 === 0) : todos;
      }),
    ),
    { initialValue: [] as number[] },
  );
  protected readonly cine = computed(() => cinematicaDe(this.numero()));

  protected rotuloDe(capitulo: number): string {
    if (capitulo === CAPITULO_FINAL) return this.textos.final;
    if (capitulo === CAPITULO_REVELACION) return this.textos.revelacion;
    const epilogo = (EPILOGO as readonly number[]).indexOf(capitulo);
    return epilogo >= 0 ? this.textos.epilogo(epilogo + 1) : String(capitulo);
  }
  protected readonly jugando = signal(true);
}
