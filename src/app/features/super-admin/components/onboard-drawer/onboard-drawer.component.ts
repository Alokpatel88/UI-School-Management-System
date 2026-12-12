import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OnboardSchoolRequest } from '@core/models/school.model';
import { ToastService } from '@core/services/toast.service';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { SchoolService } from '../../services/school.service';

@Component({
  selector: 'app-onboard-drawer',
  standalone: true,
  imports: [FormsModule, SlideDrawerComponent],
  templateUrl: './onboard-drawer.component.html',
  styleUrl: './onboard-drawer.component.scss',
})
export class OnboardDrawerComponent {
  private readonly schoolService = inject(SchoolService);
  private readonly toast = inject(ToastService);

  readonly open = input.required<boolean>();
  readonly closed = output<void>();
  readonly onboarded = output<void>();

  readonly submitting = signal(false);
  form: OnboardSchoolRequest = this.emptyForm();

  submit(): void {
    this.submitting.set(true);
    this.schoolService.onboardSchool(this.form).subscribe({
      next: () => {
        this.submitting.set(false);
        this.toast.success(`School "${this.form.name}" onboarded with isolated schema!`);
        this.form = this.emptyForm();
        this.onboarded.emit();
        this.closed.emit();
      },
      error: (err) => {
        this.submitting.set(false);
        this.toast.error(err.error?.message || 'School onboarding failed.');
      },
    });
  }

  private emptyForm(): OnboardSchoolRequest {
    return {
      schoolCode: '',
      name: '',
      email: '',
      phone: '',
      address: '',
      adminUsername: '',
      adminEmail: '',
      adminPassword: '',
    };
  }
}
