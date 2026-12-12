import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-slide-drawer',
  standalone: true,
  templateUrl: './slide-drawer.component.html',
  styleUrl: './slide-drawer.component.scss',
})
export class SlideDrawerComponent {
  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly closed = output<void>();
}
