import {
  Component,
  ChangeDetectionStrategy,
  ElementRef,
  computed,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { filter, interval, scan } from 'rxjs';
import { CodeLine } from '../../../../components-atom/component-atom.interface';
import { ColumnAndCodeLayoutComponent } from '../../../../layouts/column-and-code-layout/column-and-code-layout.component';
import { ManipulableSystemComponent } from '../../../../components-atom/manipulable-system/manipulable-system.component';
import { RXJS_INTEROP_SYSTEM } from '../../queries-systems';
import { HUECO, partes } from '../../../../libs/textos';

@Component({
  selector: 'app-rxjs-interop',
  templateUrl: './rxjs-interop.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ManipulableSystemComponent, ColumnAndCodeLayoutComponent],
})
export class RxjsInteropComponent {
  protected readonly textos = {
    toSignalPuenteaRxjs: $localize`toSignal()/toObservable() puentean RxJS y signals; untracked() lee sin crear dependencia.`,
    tocaCountBaseMultiplier: $localize`Toca count+1, base+1 y multiplier+1.`,
    multiplierNoRecalcula: $localize`multiplier+1 NO recalcula result (untracked); base+1 sí.`,
    interval: partes($localize`Un ${HUECO}:interval: de RxJS leído como signal.`),
    emisionesContadas: partes(
      $localize`count = ${HUECO}:count: · emisiones contadas = ${HUECO}:emisiones:`,
    ),
    // The values sit in the gaps too, so they stay plain template interpolations.
    subirMultiplierNoRecalcula: partes(
      $localize`base = ${HUECO}:base: · multiplier = ${HUECO}:multiplier: — subir ${HUECO}:multiplierEnfatizado: NO recalcula result (no es dependencia); subir ${HUECO}:baseEnfatizada: sí.`,
    ),
  };

  readonly closingSystem = RXJS_INTEROP_SYSTEM;
  private readonly host = inject(ElementRef).nativeElement as HTMLElement;
  // Observable -> signal: an RxJS stopwatch read as a signal.
  //
  // It counts only while the page can be used: an `inert` ancestor means something is on top of it.
  // What it counts are the ticks that pass the filter (`scan`), not the index of `interval`, so it
  // goes on from where it was instead of jumping. The journey's pause (`.fondo-en-pausa`) does NOT
  // stop it: the count is the lesson, not background life.
  readonly seconds = toSignal(
    interval(1000).pipe(
      filter(() => !this.host.closest('[inert]')),
      scan((total) => total + 1, 0),
    ),
    { initialValue: 0 },
  );

  // signal -> observable -> signal: contamos cuántas veces cambió `count`.
  readonly count = signal(0);
  private readonly count$ = toObservable(this.count);
  readonly emissions = toSignal(this.count$.pipe(scan((total) => total + 1, 0)), {
    initialValue: 0,
  });

  // untracked(): `result` depende de `base` pero NO de `multiplier`.
  readonly base = signal(10);
  readonly multiplier = signal(2);
  readonly result = computed(() => this.base() * untracked(() => this.multiplier()));

  incCount() {
    this.count.update((value) => value + 1);
  }

  incBase() {
    this.base.update((value) => value + 1);
  }

  incMultiplier() {
    this.multiplier.update((value) => value + 1);
  }

  readonly lines: CodeLine[] = [
    { line: 'seconds = toSignal(interval(1000), ...);', active: false },
    { line: '', active: false },
    { line: 'count$ = toObservable(this.count);', active: false },
    { line: '', active: false },
    { line: 'result = computed(() =>', active: true },
    { line: '  this.base() * untracked(() => this.multiplier())', active: true },
    { line: ');', active: true },
  ];
}
