import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CreateTeacherRequest, TeacherResponse } from '@core/models/staff.model';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { StaffService } from '../../services/staff.service';

@Component({
  selector: 'app-teachers-page',
  standalone: true,
  imports: [
    FormsModule,
    StatusBadgeComponent,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    ConfirmModalComponent,
    InrCurrencyPipe,
  ],
  templateUrl: './teachers-page.component.html',
  styleUrl: './teachers-page.component.scss',
})
export class TeachersPageComponent implements OnInit {
  private readonly staffService = inject(StaffService);
  private readonly toast = inject(ToastService);

  readonly teachers = signal<TeacherResponse[]>([]);
  readonly loading = signal(true);
  readonly drawerOpen = signal(false);
  readonly editingTeacher = signal<TeacherResponse | null>(null);
  readonly deletingTeacher = signal<TeacherResponse | null>(null);
  readonly saving = signal(false);

  form: CreateTeacherRequest = this.emptyForm();

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.staffService.listTeachers().subscribe({
      next: (res) => {
        this.teachers.set(res.data?.content ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editingTeacher.set(null);
    this.form = this.emptyForm();
    this.drawerOpen.set(true);
  }

  openEdit(t: TeacherResponse): void {
    this.editingTeacher.set(t);
    this.form = {
      employeeCode: t.employeeCode,
      firstName: t.firstName,
      lastName: t.lastName ?? '',
      email: t.email,
      phone: t.phone ?? '',
      qualification: t.qualification ?? '',
      designation: t.designation,
      department: t.department ?? '',
      specialization: t.specialization ?? '',
      baseSalary: t.baseSalary,
      bankAccountNo: t.bankAccountNo ?? '',
      ifscCode: t.ifscCode ?? '',
      createLogin: false,
      loginPassword: '',
      loginRole: 'TEACHER',
    };
    this.drawerOpen.set(true);
  }

  save(): void {
    this.saving.set(true);
    const editing = this.editingTeacher();

    if (editing) {
      this.staffService
        .updateTeacher(editing.id, {
          firstName: this.form.firstName,
          lastName: this.form.lastName || undefined,
          phone: this.form.phone || undefined,
          qualification: this.form.qualification || undefined,
          designation: this.form.designation || undefined,
          department: this.form.department || undefined,
          specialization: this.form.specialization || undefined,
          baseSalary: Number(this.form.baseSalary),
          bankAccountNo: this.form.bankAccountNo || undefined,
          ifscCode: this.form.ifscCode || undefined,
        })
        .subscribe({
          next: () => {
            this.saving.set(false);
            this.toast.success('Teacher profile updated!');
            this.drawerOpen.set(false);
            this.load();
          },
          error: (err) => {
            this.saving.set(false);
            this.toast.error(err.error?.message || 'Failed to update teacher.');
          },
        });
    } else {
      this.staffService.createTeacher(this.form).subscribe({
        next: () => {
          this.saving.set(false);
          this.toast.success('Teacher added successfully!');
          this.drawerOpen.set(false);
          this.load();
        },
        error: (err) => {
          this.saving.set(false);
          this.toast.error(err.error?.message || 'Failed to add teacher.');
        },
      });
    }
  }

  toggleStatus(t: TeacherResponse): void {
    const next = t.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.staffService.updateTeacherStatus(t.id, next).subscribe({
      next: () => {
        this.toast.success(`Teacher marked ${next}`);
        this.load();
      },
    });
  }

  confirmDelete(): void {
    const target = this.deletingTeacher();
    if (!target) return;
    this.staffService.deleteTeacher(target.id).subscribe({
      next: () => {
        this.toast.success(`Teacher ${target.fullName} deleted.`);
        this.deletingTeacher.set(null);
        this.load();
      },
      error: (err) => {
        this.deletingTeacher.set(null);
        this.toast.error(err.error?.message || 'Failed to delete teacher.');
      },
    });
  }

  private emptyForm(): CreateTeacherRequest {
    return {
      employeeCode: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      qualification: '',
      designation: 'TEACHER',
      department: '',
      specialization: '',
      baseSalary: 35000,
      bankAccountNo: '',
      ifscCode: '',
      createLogin: false,
      loginPassword: '',
      loginRole: 'TEACHER',
    };
  }
}
