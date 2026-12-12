import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DefaulterRow,
  FeeReportResponse,
  MonthlyCollectionReport,
  ReminderRuleRequest,
  ReminderRuleResponse,
} from '@core/models/fee.model';
import { ToastService } from '@core/services/toast.service';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { FeeService } from '../../services/fee.service';

@Component({
  selector: 'app-fee-reports',
  standalone: true,
  imports: [FormsModule, StatCardComponent, StatusBadgeComponent, InrCurrencyPipe],
  templateUrl: './fee-reports.component.html',
  styleUrl: './fee-reports.component.scss',
})
export class FeeReportsComponent implements OnInit {
  private readonly feeService = inject(FeeService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'OVERVIEW' | 'DEFAULTERS' | 'REMINDERS'>('OVERVIEW');
  readonly report = signal<FeeReportResponse>({ totalDue: 0, totalCollected: 0, totalPending: 0 });
  readonly defaulters = signal<DefaulterRow[]>([]);
  readonly monthly = signal<MonthlyCollectionReport | null>(null);
  readonly rules = signal<ReminderRuleResponse[]>([]);

  year = new Date().getFullYear();
  ruleForm: ReminderRuleRequest = { ruleCode: '', offsetDays: -2, channel: 'WHATSAPP', active: true };

  readonly collectionPercent = computed(() => {
    const r = this.report();
    if (!r.totalDue || r.totalDue <= 0) return 0;
    return Math.min(100, Math.round((r.totalCollected / r.totalDue) * 100));
  });

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.feeService.getSummaryReport().subscribe({
      next: (res) => { if (res.data) this.report.set(res.data); },
    });
    this.feeService.getMonthlyCollection(this.year).subscribe({
      next: (res) => this.monthly.set(res.data ?? null),
    });
    this.feeService.getDefaulters().subscribe({
      next: (res) => this.defaulters.set(res.data ?? []),
    });
    this.feeService.listReminderRules().subscribe({
      next: (res) => this.rules.set(res.data ?? []),
    });
  }

  createRule(): void {
    this.feeService.createReminderRule(this.ruleForm).subscribe({
      next: () => {
        this.toast.success('Fee reminder rule added!');
        this.ruleForm = { ruleCode: '', offsetDays: -2, channel: 'WHATSAPP', active: true };
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to add rule.'),
    });
  }

  deleteRule(id: number): void {
    this.feeService.deleteReminderRule(id).subscribe({
      next: () => {
        this.toast.success('Reminder rule deleted.');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to delete rule.'),
    });
  }

  runRemindersNow(): void {
    this.feeService.runRemindersNow().subscribe({
      next: (res) => this.toast.success(`Dispatched ${res.data ?? 0} fee reminder(s)!`),
      error: () => this.toast.error('Failed to run fee reminders.'),
    });
  }
}
