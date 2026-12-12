import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TeacherResponse } from '@core/models/staff.model';
import { SchoolClassRequest, SchoolClassResponse, StudentResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { StaffService } from '@features/staff/services/staff.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-classes-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusBadgeComponent,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    ConfirmModalComponent,
    InrCurrencyPipe,
  ],
  templateUrl: './classes-page.component.html',
  styleUrl: './classes-page.component.scss',
})
export class ClassesPageComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly staffService = inject(StaffService);
  private readonly toast = inject(ToastService);

  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly teachers = signal<TeacherResponse[]>([]);
  readonly selectedClass = signal<SchoolClassResponse | null>(null);
  readonly classStudents = signal<StudentResponse[]>([]);
  readonly loading = signal(true);
  readonly loadingStudents = signal(false);

  // Add / Edit Drawer
  readonly formDrawerOpen = signal(false);
  readonly editingClass = signal<SchoolClassResponse | null>(null);
  readonly saving = signal(false);
  form: SchoolClassRequest = this.emptyForm();

  // Smart Seed Drawer
  readonly seedDrawerOpen = signal(false);
  readonly seeding = signal(false);
  readonly seedOptions = ['Nursery', 'LKG', 'UKG', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  readonly selectedSeedCodes = signal<Set<string>>(new Set(['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']));
  seedSection = 'A';

  // Confirm Delete Modal
  readonly deletingClass = signal<SchoolClassResponse | null>(null);

  ngOnInit(): void {
    this.loadClasses();
    this.staffService.listTeachers('ACTIVE').subscribe({
      next: (res) => this.teachers.set(res.data?.content ?? []),
      error: () => {},
    });
  }

  loadClasses(): void {
    this.loading.set(true);
    this.studentService.listClasses().subscribe({
      next: (res) => {
        this.classes.set(res.data ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editingClass.set(null);
    this.form = this.emptyForm();
    this.formDrawerOpen.set(true);
  }

  openEdit(c: SchoolClassResponse, event: Event): void {
    event.stopPropagation();
    this.editingClass.set(c);
    this.form = {
      classCode: c.classCode,
      displayName: c.displayName,
      section: c.section,
      classTeacherId: c.classTeacherId ?? null,
      roomNumber: c.roomNumber ?? '',
      maxCapacity: c.maxCapacity,
      academicYearId: c.academicYearId ?? null,
    };
    this.formDrawerOpen.set(true);
  }

  saveClass(): void {
    this.saving.set(true);
    const editing = this.editingClass();
    const obs = editing
      ? this.studentService.updateClass(editing.id, this.form)
      : this.studentService.createClass(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(editing ? 'Class updated!' : `Class ${this.form.classCode}-${this.form.section || 'A'} created!`);
        this.formDrawerOpen.set(false);
        this.loadClasses();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err.error?.message || 'Failed to save class.');
      },
    });
  }

  toggleStatus(c: SchoolClassResponse, event: Event): void {
    event.stopPropagation();
    this.studentService.toggleClassStatus(c.id, !c.active).subscribe({
      next: () => {
        this.toast.success(`Class ${c.displayName}-${c.section} marked ${!c.active ? 'ACTIVE' : 'INACTIVE'}.`);
        this.loadClasses();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to update status.'),
    });
  }

  requestDelete(c: SchoolClassResponse, event: Event): void {
    event.stopPropagation();
    this.deletingClass.set(c);
  }

  confirmDelete(): void {
    const target = this.deletingClass();
    if (!target) return;
    this.studentService.deleteClass(target.id).subscribe({
      next: () => {
        this.toast.success(`Class ${target.displayName}-${target.section} deleted.`);
        if (this.selectedClass()?.id === target.id) this.selectedClass.set(null);
        this.deletingClass.set(null);
        this.loadClasses();
      },
      error: (err) => {
        this.deletingClass.set(null);
        this.toast.error(err.error?.message || 'Failed to delete class.');
      },
    });
  }

  // --- Smart Seed Selector ---
  toggleSeedCode(code: string): void {
    const next = new Set(this.selectedSeedCodes());
    if (next.has(code)) next.delete(code);
    else next.add(code);
    this.selectedSeedCodes.set(next);
  }

  selectAllSeeds(): void {
    this.selectedSeedCodes.set(new Set(this.seedOptions));
  }

  clearAllSeeds(): void {
    this.selectedSeedCodes.set(new Set());
  }

  submitSeedSelected(): void {
    const list = Array.from(this.selectedSeedCodes());
    if (list.length === 0) {
      this.toast.warning('Select at least one class to seed.');
      return;
    }
    this.seeding.set(true);
    this.studentService.seedSelectedClasses(list, this.seedSection.trim() || 'A').subscribe({
      next: (res) => {
        this.seeding.set(false);
        this.toast.success(`Seeded ${res.data?.length ?? 0} new class(es)!`);
        this.seedDrawerOpen.set(false);
        this.loadClasses();
      },
      error: (err) => {
        this.seeding.set(false);
        this.toast.error(err.error?.message || 'Failed to seed selected classes.');
      },
    });
  }

  selectClass(c: SchoolClassResponse): void {
    this.selectedClass.set(c);
    this.loadingStudents.set(true);
    this.studentService.listStudentsByClass(c.classCode, c.section, 'ACTIVE').subscribe({
      next: (res) => {
        this.classStudents.set(res.data?.content ?? []);
        this.loadingStudents.set(false);
      },
      error: () => this.loadingStudents.set(false),
    });
  }

  private emptyForm(): SchoolClassRequest {
    return { classCode: '', displayName: '', section: 'A', classTeacherId: null, roomNumber: '', maxCapacity: 40 };
  }
}
