import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SchoolResponse, UpdateSchoolRequest } from '@core/models/school.model';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { OnboardDrawerComponent } from '../../components/onboard-drawer/onboard-drawer.component';
import { SchoolService } from '../../services/school.service';

@Component({
  selector: 'app-schools-list',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    StatusBadgeComponent,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    ConfirmModalComponent,
    OnboardDrawerComponent,
  ],
  templateUrl: './schools-list.component.html',
  styleUrl: './schools-list.component.scss',
})
export class SchoolsListComponent implements OnInit {
  private readonly schoolService = inject(SchoolService);
  private readonly toast = inject(ToastService);

  readonly schools = signal<SchoolResponse[]>([]);
  readonly loading = signal(true);
  readonly drawerOpen = signal(false);
  readonly editingSchool = signal<SchoolResponse | null>(null);
  readonly togglingSchool = signal<SchoolResponse | null>(null);
  readonly savingEdit = signal(false);

  editForm: UpdateSchoolRequest = { name: '', board: 'CBSE', subscriptionPlan: 'GROWTH' };

  ngOnInit(): void {
    this.loadSchools();
  }

  loadSchools(): void {
    this.loading.set(true);
    this.schoolService.listSchools().subscribe({
      next: (res) => {
        this.schools.set(res.data?.content ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openEdit(s: SchoolResponse): void {
    this.editingSchool.set(s);
    this.editForm = {
      name: s.name,
      board: s.board || 'CBSE',
      affiliationNo: s.affiliationNo || '',
      principalName: s.principalName || '',
      email: s.email || '',
      phone: s.phone || '',
      website: s.website || '',
      address: s.address || '',
      city: s.city || '',
      state: s.state || '',
      pincode: s.pincode || '',
      subscriptionPlan: s.subscriptionPlan || 'GROWTH',
    };
  }

  saveEdit(): void {
    const target = this.editingSchool();
    if (!target) return;
    this.savingEdit.set(true);
    this.schoolService.updateSchool(target.id, this.editForm).subscribe({
      next: () => {
        this.savingEdit.set(false);
        this.toast.success(`School "${this.editForm.name}" updated!`);
        this.editingSchool.set(null);
        this.loadSchools();
      },
      error: (err) => {
        this.savingEdit.set(false);
        this.toast.error(err.error?.message || 'Failed to update school.');
      },
    });
  }

  confirmToggleStatus(): void {
    const target = this.togglingSchool();
    if (!target) return;
    const nextStatus = target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    this.schoolService.updateStatus(target.id, nextStatus).subscribe({
      next: () => {
        this.toast.success(`School "${target.name}" marked ${nextStatus}.`);
        this.togglingSchool.set(null);
        this.loadSchools();
      },
      error: (err) => {
        this.togglingSchool.set(null);
        this.toast.error(err.error?.message || 'Failed to update school status.');
      },
    });
  }
}
