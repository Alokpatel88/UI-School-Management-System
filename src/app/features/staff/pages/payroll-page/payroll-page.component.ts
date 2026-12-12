import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PayrollSummaryResponse, SalaryResponse } from '@core/models/staff.model';
import { ToastService } from '@core/services/toast.service';
import { StatCardComponent } from '@shared/components/stat-card/stat-card.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { StaffService } from '../../services/staff.service';

@Component({
  selector: 'app-payroll-page',
  standalone: true,
  imports: [FormsModule, StatCardComponent, StatusBadgeComponent, InrCurrencyPipe],
  templateUrl: './payroll-page.component.html',
  styleUrl: './payroll-page.component.scss',
})
export class PayrollPageComponent implements OnInit {
  private readonly staffService = inject(StaffService);
  private readonly toast = inject(ToastService);

  readonly salaries = signal<SalaryResponse[]>([]);
  readonly summary = signal<PayrollSummaryResponse | null>(null);

  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.staffService.listSalaries(this.month, this.year).subscribe({
      next: (res) => this.salaries.set(res.data ?? []),
    });
    this.staffService.getPayrollSummary(this.month, this.year).subscribe({
      next: (res) => this.summary.set(res.data ?? null),
    });
  }

  generate(): void {
    this.staffService.generateMonthlyPayroll(this.month, this.year).subscribe({
      next: (res) => {
        this.toast.success(`Generated ${res.data?.length ?? 0} salary drafts!`);
        this.load();
      },
      error: (err) => this.toast.error(err.error?.message || 'Payroll generation failed.'),
    });
  }

  markPaid(s: SalaryResponse): void {
    this.staffService
      .markSalaryPaid(s.id, { paymentMode: 'BANK_TRANSFER', transactionRef: `SAL-${s.salaryYear}${s.salaryMonth}-${s.id}` })
      .subscribe({
        next: () => {
          this.toast.success(`Salary marked PAID for ${s.teacherName}`);
          this.load();
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to mark paid.'),
      });
  }
}
