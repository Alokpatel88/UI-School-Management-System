import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ManualSendRequest,
  NotificationLogResponse,
  NotificationStatsResponse,
  TemplateResponse,
} from '@core/models/notification.model';
import { ToastService } from '@core/services/toast.service';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [DatePipe, FormsModule, StatCardComponent, StatusBadgeComponent],
  templateUrl: './notifications-page.component.html',
  styleUrl: './notifications-page.component.scss',
})
export class NotificationsPageComponent implements OnInit {
  private readonly notifService = inject(NotificationService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'LOGS' | 'TEMPLATES' | 'SEND'>('LOGS');
  readonly logs = signal<NotificationLogResponse[]>([]);
  readonly templates = signal<TemplateResponse[]>([]);
  readonly stats = signal<NotificationStatsResponse>({
    totalSent: 0,
    totalFailed: 0,
    totalSkippedUnconfigured: 0,
    totalPending: 0,
  });

  statusFilter = '';
  sendForm: ManualSendRequest = {
    recipient: '',
    channel: 'IN_APP',
    notificationType: 'GENERAL_ANNOUNCEMENT',
    subject: '',
    messageBody: '',
  };

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.notifService.getStats().subscribe({
      next: (res) => { if (res.data) this.stats.set(res.data); },
    });
    this.notifService.listLogs(this.statusFilter || undefined).subscribe({
      next: (res) => this.logs.set(res.data?.content ?? []),
    });
    this.notifService.listTemplates().subscribe({
      next: (res) => this.templates.set(res.data ?? []),
    });
  }

  retry(id: number): void {
    this.notifService.retry(id).subscribe({
      next: () => {
        this.toast.success('Notification retry attempted.');
        this.loadAll();
      },
    });
  }

  sendManual(): void {
    this.notifService.sendManual(this.sendForm).subscribe({
      next: () => {
        this.toast.success('Notification dispatched!');
        this.sendForm = { recipient: '', channel: 'IN_APP', notificationType: 'GENERAL_ANNOUNCEMENT', subject: '', messageBody: '' };
        this.activeTab.set('LOGS');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to send notification.'),
    });
  }
}
