import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { ClickInButton } from '../component.interface';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-event',
  templateUrl: './event.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
})
export class EventComponent {
  readonly event = input.required<ClickInButton>();
}
