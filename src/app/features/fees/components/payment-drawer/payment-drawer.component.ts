import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FeeLedgerResponse } from '@core/models/fee.model';
import { ToastService } from '@core/services/toast.service';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { FeeService } from '../../services/fee.service';

@Component({
  selector: 'app-payment-drawer',
  standalone: true,
  imports: [FormsModule, SlideDrawerComponent, InrCurrencyPipe],
  templateUrl: './payment-drawer.component.html',
  styleUrl: './payment-drawer.component.scss',
})
export class PaymentDrawerComponent {
  private readonly feeService = inject(FeeService);
  private readonly toast = inject(ToastService);

  readonly ledger = input<FeeLedgerResponse | null>(null);
  readonly closed = output<void>();
  readonly paid = output<void>();

  readonly submitting = signal(false);
  // Persisted per drawer session so retries reuse the same Idempotency-Key
  readonly idempotencyKey = signal('');

  amount = 0;
  paymentMode = 'UPI';
  transactionRef = '';

  constructor() {
    effect(() => {
      const current = this.ledger();
      if (current) {
        this.amount = current.remainingAmount;
        this.paymentMode = 'UPI';
        this.transactionRef = '';
        this.idempotencyKey.set(crypto.randomUUID());
      }
    });
  }

  submit(): void {
    const current = this.ledger();
    if (!current) return;

    this.submitting.set(true);
    this.feeService
      .recordPayment(this.idempotencyKey(), {
        ledgerId: current.id,
        amount: this.amount,
        paymentMode: this.paymentMode,
        transactionRef: this.transactionRef || undefined,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toast.success('Payment recorded safely (Idempotency protected)!');
          this.paid.emit();
          this.closed.emit();
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.error(err.error?.message || 'Payment failed.');
        },
      });
  }
}
