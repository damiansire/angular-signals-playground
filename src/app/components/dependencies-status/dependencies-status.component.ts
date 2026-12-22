import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-dependencies-status',
  imports: [],
  templateUrl: './dependencies-status.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dependencies-status.component.css',
})
export class DependenciesStatusComponent {
  protected readonly textos = {
    signalsAdentro: $localize`Signals adentro`,
    dependencias: $localize`Dependencias`,
  };

  readonly dependencies = input<string[]>([]);
  readonly signalsInside = input<string[]>([]);
  readonly computedName = input('');
}
