import { Component, OnInit, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AcademicYearResponse } from '@core/models/school.model';
import { SchoolClassResponse, StudentResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { SchoolOpsService } from '@features/school-ops/services/school-ops.service';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-student-form-drawer',
  standalone: true,
  imports: [FormsModule, SlideDrawerComponent],
  templateUrl: './student-form-drawer.component.html',
  styleUrl: './student-form-drawer.component.scss',
})
export class StudentFormDrawerComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly opsService = inject(SchoolOpsService);
  private readonly toast = inject(ToastService);

  readonly open = input.required<boolean>();
  readonly student = input<StudentResponse | null>(null);
  readonly closed = output<void>();
  readonly saved = output<void>();

  readonly submitting = signal(false);
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly academicYears = signal<AcademicYearResponse[]>([]);
  readonly isEditMode = computed(() => !!this.student());

  form = this.emptyForm();

  constructor() {
    effect(() => {
      const target = this.student();
      if (target) {
        this.form = {
          admissionNo: target.admissionNo,
          rollNumber: target.rollNumber ?? '',
          firstName: target.firstName,
          lastName: target.lastName ?? '',
          classId: target.classId,
          section: target.section ?? 'A',
          batchName: target.batchName ?? '',
          gender: target.gender ?? '',
          dateOfBirth: target.dateOfBirth ?? '',
          bloodGroup: target.bloodGroup ?? '',
          fatherName: target.fatherName ?? '',
          motherName: target.motherName ?? '',
          parentName: target.parentName ?? '',
          parentPhone: target.parentPhone ?? '',
          parentEmail: target.parentEmail ?? '',
          address: target.address ?? '',
          academicYearId: this.academicYears()[0]?.id ?? 1,
          status: target.status,
          studentLoginEmail: '',
          studentLoginPassword: '',
        };
      } else {
        this.form = this.emptyForm();
      }
    });
  }

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.classes.set(list);
        if (!this.form.classId && list.length > 0) {
          this.form.classId = list[0].classCode;
          this.form.section = list[0].section;
        }
      },
      error: () => {},
    });
    this.opsService.listAcademicYears().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.academicYears.set(list);
        const active = list.find((y) => y.active) ?? list[0];
        if (active) this.form.academicYearId = active.id;
      },
      error: () => {},
    });
  }

  submit(): void {
    this.submitting.set(true);
    const editing = this.student();

    if (editing) {
      this.studentService
        .updateStudent(editing.id, {
          firstName: this.form.firstName,
          lastName: this.form.lastName || undefined,
          classId: this.form.classId,
          section: this.form.section || undefined,
          batchName: this.form.batchName || undefined,
          rollNumber: this.form.rollNumber || undefined,
          gender: this.form.gender || undefined,
          dateOfBirth: this.form.dateOfBirth || undefined,
          bloodGroup: this.form.bloodGroup || undefined,
          fatherName: this.form.fatherName || undefined,
          motherName: this.form.motherName || undefined,
          parentName: this.form.parentName || this.form.fatherName || undefined,
          parentPhone: this.form.parentPhone || undefined,
          parentEmail: this.form.parentEmail || undefined,
          address: this.form.address || undefined,
          status: this.form.status,
        })
        .subscribe({
          next: () => this.onSuccess('Student profile updated!'),
          error: (err) => this.onError(err, 'Failed to update student.'),
        });
    } else {
      this.studentService
        .enrollStudent({
          admissionNo: this.form.admissionNo,
          firstName: this.form.firstName,
          lastName: this.form.lastName || undefined,
          classId: this.form.classId,
          section: this.form.section || undefined,
          batchName: this.form.batchName || undefined,
          rollNumber: this.form.rollNumber || undefined,
          gender: this.form.gender || undefined,
          dateOfBirth: this.form.dateOfBirth || undefined,
          bloodGroup: this.form.bloodGroup || undefined,
          fatherName: this.form.fatherName || undefined,
          motherName: this.form.motherName || undefined,
          parentName: this.form.parentName || this.form.fatherName || undefined,
          parentPhone: this.form.parentPhone || undefined,
          parentEmail: this.form.parentEmail || undefined,
          address: this.form.address || undefined,
          academicYearId: this.form.academicYearId,
          studentLoginEmail: this.form.studentLoginEmail || undefined,
          studentLoginPassword: this.form.studentLoginPassword || undefined,
        })
        .subscribe({
          next: () => this.onSuccess('Student enrolled & initial fee ledgers created!'),
          error: (err) => this.onError(err, 'Failed to enroll student.'),
        });
    }
  }

  private onSuccess(message: string): void {
    this.submitting.set(false);
    this.toast.success(message);
    this.form = this.emptyForm();
    this.saved.emit();
    this.closed.emit();
  }

  private onError(err: { error?: { message?: string } }, fallback: string): void {
    this.submitting.set(false);
    this.toast.error(err.error?.message || fallback);
  }

  private emptyForm() {
    return {
      admissionNo: '',
      rollNumber: '',
      firstName: '',
      lastName: '',
      classId: this.classes()[0]?.classCode ?? '10',
      section: 'A',
      batchName: '',
      gender: '',
      dateOfBirth: '',
      bloodGroup: '',
      fatherName: '',
      motherName: '',
      parentName: '',
      parentPhone: '',
      parentEmail: '',
      address: '',
      academicYearId: (this.academicYears().find((y) => y.active)?.id ?? 1) as number | null,
      status: 'ACTIVE',
      studentLoginEmail: '',
      studentLoginPassword: '',
    };
  }
}
