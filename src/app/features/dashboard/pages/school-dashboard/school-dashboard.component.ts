import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardAnalyticsResponse } from '@core/models/dashboard.model';
import { ToastService } from '@core/services/toast.service';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-school-dashboard',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    RouterLink,
    StatCardComponent,
    SkeletonLoaderComponent,
    StatusBadgeComponent,
    InrCurrencyPipe,
  ],
  templateUrl: './school-dashboard.component.html',
  styleUrl: './school-dashboard.component.scss',
})
export class SchoolDashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly exporting = signal(false);
  readonly analytics = signal<DashboardAnalyticsResponse | null>(null);

  classFilter = '';
  fromDate = '';
  toDate = '';

  readonly collectionRate = computed(() => {
    const a = this.analytics();
    if (!a || !a.totalFeeDue || a.totalFeeDue <= 0) return 0;
    return Math.min(100, Math.round((a.totalFeeCollected / a.totalFeeDue) * 100));
  });

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.loading.set(true);
    this.dashboardService
      .getAnalytics(
        this.classFilter.trim() || undefined,
        this.fromDate || undefined,
        this.toDate || undefined
      )
      .subscribe({
        next: (res) => {
          this.analytics.set(res.data ?? null);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  downloadReport(type: 'fees' | 'attendance', format: 'PDF' | 'EXCEL'): void {
    this.exporting.set(true);
    const cls = this.classFilter.trim() || undefined;
    const obs =
      type === 'fees'
        ? this.dashboardService.exportFees(format, cls)
        : this.dashboardService.exportAttendance(format, cls, this.fromDate || undefined, this.toDate || undefined);

    obs.subscribe({
      next: (blob) => {
        this.exporting.set(false);
        const ext = format === 'EXCEL' ? 'xlsx' : 'pdf';
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-report.${ext}`;
        a.click();
        URL.revokeObjectURL(url);
        this.toast.success(`Downloaded ${type}-report.${ext}`);
      },
      error: () => {
        this.exporting.set(false);
        this.toast.error('Failed to export report.');
      },
    });
  }
}
