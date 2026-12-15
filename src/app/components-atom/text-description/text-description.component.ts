import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-text-description',
  imports: [],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './text-description.component.html',
})
export class TextDescriptionComponent {
  readonly text = input<string>('');
}
