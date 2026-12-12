import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FeeLedgerResponse } from '@core/models/fee.model';
import { ToastService } from '@core/services/toast.service';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { PaymentDrawerComponent } from '../../components/payment-drawer/payment-drawer.component';
import { FeeService } from '../../services/fee.service';

@Component({
  selector: 'app-fee-ledgers',
  standalone: true,
  imports: [
    FormsModule,
    StatusBadgeComponent,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    InrCurrencyPipe,
    PaymentDrawerComponent,
  ],
  templateUrl: './fee-ledgers.component.html',
  styleUrl: './fee-ledgers.component.scss',
})
export class FeeLedgersComponent implements OnInit {
  private readonly feeService = inject(FeeService);
  private readonly toast = inject(ToastService);

  readonly statusFilter = signal<'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'>('PENDING');
  readonly ledgers = signal<FeeLedgerResponse[]>([]);
  readonly loading = signal(true);
  readonly activeLedger = signal<FeeLedgerResponse | null>(null);
  readonly adjustLedger = signal<FeeLedgerResponse | null>(null);
  readonly adjustMode = signal<'DISCOUNT' | 'LATE_FEE'>('DISCOUNT');

  discountAmount = 0;
  discountReason = '';
  lateFeeAmount = 0;

  readonly statuses: Array<'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'> = ['PENDING', 'PARTIAL', 'PAID', 'OVERDUE'];

  ngOnInit(): void {
    this.load();
  }

  selectStatus(status: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE'): void {
    this.statusFilter.set(status);
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.feeService.listLedgersByStatus(this.statusFilter()).subscribe({
      next: (res) => {
        this.ledgers.set(res.data?.content ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openAdjust(ledger: FeeLedgerResponse, mode: 'DISCOUNT' | 'LATE_FEE'): void {
    this.adjustLedger.set(ledger);
    this.adjustMode.set(mode);
    this.discountAmount = ledger.discountAmount ?? 0;
    this.discountReason = ledger.discountReason ?? '';
    this.lateFeeAmount = ledger.lateFeeAmount ?? 0;
  }

  submitAdjustment(): void {
    const target = this.adjustLedger();
    if (!target) return;

    if (this.adjustMode() === 'DISCOUNT') {
      this.feeService
        .applyDiscount(target.id, {
          discountAmount: Number(this.discountAmount),
          reason: this.discountReason.trim() || 'Scholarship / Concession',
        })
        .subscribe({
          next: () => {
            this.toast.success('Discount applied & ledger recalculated!');
            this.adjustLedger.set(null);
            this.load();
          },
          error: (err) => this.toast.error(err.error?.message || 'Failed to apply discount.'),
        });
    } else {
      this.feeService.applyLateFee(target.id, { lateFeeAmount: Number(this.lateFeeAmount) }).subscribe({
        next: () => {
          this.toast.success('Late fee applied & ledger recalculated!');
          this.adjustLedger.set(null);
          this.load();
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to apply late fee.'),
      });
    }
  }
}
