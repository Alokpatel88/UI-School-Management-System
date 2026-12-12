import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();

  readonly variant = computed(() => {
    const s = this.status().toUpperCase();
    if (['ACTIVE', 'PAID', 'HEALTHY', 'SENT', 'COMPLETED', 'PRESENT'].includes(s)) return 'emerald';
    if (['SCHEDULED', 'ONGOING'].includes(s)) return 'indigo';
    if (['PENDING', 'PARTIAL', 'RESCHEDULED', 'LATE', 'LEAVE', 'SKIPPED_UNCONFIGURED'].includes(s)) return 'amber';
    if (['OVERDUE', 'SUSPENDED', 'REVERSED', 'INACTIVE', 'FAILED', 'CANCELLED', 'ABSENT', 'LEFT'].includes(s)) return 'rose';
    return 'slate';
  });
}
