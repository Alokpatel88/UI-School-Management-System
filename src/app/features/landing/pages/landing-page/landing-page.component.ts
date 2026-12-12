import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing-page',
  standalone: true,
  imports: [RouterLink, FormsModule],
  templateUrl: './landing-page.component.html',
  styleUrl: './landing-page.component.scss',
})
export class LandingPageComponent {
  readonly annualBilling = signal(true);
  readonly demoSubmitted = signal(false);

  demoForm = { schoolName: '', phone: '', email: '' };

  readonly services = [
    { icon: '🛡️', title: 'Dedicated Schema Isolation', desc: 'Every school gets its own isolated PostgreSQL schema — zero cross-school data leakage.' },
    { icon: '💳', title: 'Zero-Duplicate Payments', desc: 'Idempotency-protected fee collection with instant UPI/cash receipts and immutable reversal audit trails.' },
    { icon: '⚡', title: 'Auto Fee Ledgers', desc: 'Enroll a student and pending fee ledgers generate automatically based on class fee structures.' },
    { icon: '📢', title: 'Instant Notice Board', desc: 'Publish targeted announcements for parents, teachers, or all students in seconds.' },
    { icon: '📱', title: 'Mobile App Ready', desc: 'Built-in JWT multi-device auth, FCM push token support, and single-call student overview APIs.' },
    { icon: '📊', title: 'Real-Time Fee Reports', desc: 'Track total due, collected, and pending balances live across academic sessions.' },
  ];

  readonly plans = [
    {
      name: 'Starter',
      subtitle: 'For growing schools up to 500 students',
      monthlyPrice: '2,999',
      annualPrice: '2,399',
      popular: false,
      features: ['Up to 500 Students', 'Dedicated Isolated Schema', 'Student & Notice Management', 'Email Support'],
    },
    {
      name: 'Growth',
      subtitle: 'Complete ERP for schools up to 1,500 students',
      monthlyPrice: '5,999',
      annualPrice: '4,799',
      popular: true,
      features: ['Up to 1,500 Students', 'Auto Fee Ledgers & Reports', 'Idempotent Payments & Reversals', 'Mobile App API Access', 'Priority Support'],
    },
    {
      name: 'Enterprise',
      subtitle: 'Unlimited scale for school chains & groups',
      monthlyPrice: '11,999',
      annualPrice: '9,599',
      popular: false,
      features: ['Unlimited Students', 'Multi-Branch Super Admin', 'Custom Domain & Branding', 'Dedicated Onboarding Engineer', '24/7 SLA Support'],
    },
  ];

  submitDemo(): void {
    if (this.demoForm.schoolName && this.demoForm.email) {
      this.demoSubmitted.set(true);
    }
  }
}
