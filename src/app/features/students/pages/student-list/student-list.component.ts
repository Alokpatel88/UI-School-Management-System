import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SchoolClassResponse, StudentResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { StudentFormDrawerComponent } from '../../components/student-form-drawer/student-form-drawer.component';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    StatusBadgeComponent,
    SkeletonLoaderComponent,
    ConfirmModalComponent,
    InrCurrencyPipe,
    StudentFormDrawerComponent,
  ],
  templateUrl: './student-list.component.html',
  styleUrl: './student-list.component.scss',
})
export class StudentListComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  readonly students = signal<StudentResponse[]>([]);
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly loading = signal(true);
  readonly drawerOpen = signal(false);
  readonly editingStudent = signal<StudentResponse | null>(null);
  readonly deletingStudent = signal<StudentResponse | null>(null);

  searchQuery = '';
  classFilter = '';
  batchFilter = '';
  statusFilter = 'ACTIVE';

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => this.classes.set(res.data ?? []),
      error: () => {},
    });
    this.loadStudents();
  }

  openEnroll(): void {
    this.editingStudent.set(null);
    this.drawerOpen.set(true);
  }

  openEdit(student: StudentResponse): void {
    this.editingStudent.set(student);
    this.drawerOpen.set(true);
  }

  loadStudents(): void {
    this.loading.set(true);
    this.studentService
      .listStudents(
        0,
        50,
        this.classFilter.trim() || undefined,
        this.statusFilter === 'ALL' ? undefined : this.statusFilter,
        this.searchQuery.trim() || undefined,
        this.batchFilter.trim() || undefined
      )
      .subscribe({
        next: (res) => {
          this.students.set(res.data?.content ?? []);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  deactivateStudent(s: StudentResponse): void {
    this.studentService.deactivateStudent(s.id, { status: 'LEFT', leavingReason: 'Left school' }).subscribe({
      next: () => {
        this.toast.success(`${s.firstName} deactivated (marked LEFT).`);
        this.loadStudents();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to deactivate student.'),
    });
  }

  reactivateStudent(s: StudentResponse): void {
    this.studentService.reactivateStudent(s.id).subscribe({
      next: () => {
        this.toast.success(`${s.firstName} reactivated (ACTIVE).`);
        this.loadStudents();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to reactivate student.'),
    });
  }

  confirmDelete(): void {
    const target = this.deletingStudent();
    if (!target) return;
    this.studentService.deleteStudent(target.id).subscribe({
      next: () => {
        this.toast.success(`Student ${target.firstName} deleted.`);
        this.deletingStudent.set(null);
        this.loadStudents();
      },
      error: (err) => {
        this.deletingStudent.set(null);
        this.toast.error(err.error?.message || 'Failed to delete student.');
      },
    });
  }
}
