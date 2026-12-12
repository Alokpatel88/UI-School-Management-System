import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  templateUrl: './confirm-modal.component.html',
  styleUrl: './confirm-modal.component.scss',
})
export class ConfirmModalComponent {
  readonly open = input.required<boolean>();
  readonly title = input<string>('Confirm Action');
  readonly message = input<string>('Are you sure you want to proceed? This action cannot be undone.');
  readonly confirmLabel = input<string>('Delete');
  readonly tone = input<'danger' | 'primary'>('danger');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
