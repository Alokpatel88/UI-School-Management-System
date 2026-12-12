import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ExamRequest, ExamResponse, SubjectRequest, SubjectResponse } from '@core/models/academic.model';
import { AcademicYearResponse } from '@core/models/school.model';
import { SchoolClassResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { SchoolOpsService } from '@features/school-ops/services/school-ops.service';
import { StudentService } from '@features/students/services/student.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { AcademicService } from '../../services/academic.service';

@Component({
  selector: 'app-subjects-exams',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, SlideDrawerComponent, ConfirmModalComponent],
  templateUrl: './subjects-exams.component.html',
  styleUrl: './subjects-exams.component.scss',
})
export class SubjectsExamsComponent implements OnInit {
  private readonly academicService = inject(AcademicService);
  private readonly studentService = inject(StudentService);
  private readonly opsService = inject(SchoolOpsService);
  private readonly toast = inject(ToastService);

  classCode = '10';
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly academicYears = signal<AcademicYearResponse[]>([]);
  readonly subjects = signal<SubjectResponse[]>([]);
  readonly exams = signal<ExamResponse[]>([]);

  // Subject Drawer
  readonly subjectDrawerOpen = signal(false);
  readonly editingSubject = signal<SubjectResponse | null>(null);
  readonly deletingSubject = signal<SubjectResponse | null>(null);
  subjectForm: SubjectRequest = { classCode: '10', subjectCode: '', name: '', subjectType: 'THEORY', maxMarks: 100, passingMarks: 33 };

  // Exam Drawer
  readonly examDrawerOpen = signal(false);
  readonly editingExam = signal<ExamResponse | null>(null);
  readonly deletingExam = signal<ExamResponse | null>(null);
  examForm: ExamRequest = { academicYearId: 1, classCode: '10', name: '', examType: 'QUARTERLY' };

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.classes.set(list);
        if (list.length > 0) this.classCode = list[0].classCode;
        this.loadAll();
      },
      error: () => this.loadAll(),
    });
    this.opsService.listAcademicYears().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.academicYears.set(list);
        const active = list.find((y) => y.active) ?? list[0];
        if (active) this.examForm.academicYearId = active.id;
      },
      error: () => {},
    });
  }

  loadAll(): void {
    this.academicService.listSubjects(this.classCode).subscribe({
      next: (res) => this.subjects.set(res.data ?? []),
    });
    this.academicService.listExams(this.classCode).subscribe({
      next: (res) => this.exams.set(res.data ?? []),
    });
  }

  seedDefaultSubjects(): void {
    this.academicService.seedDefaultSubjects(this.classCode).subscribe({
      next: (res) => {
        this.toast.success(`Seeded ${res.data?.length ?? 0} default subjects for Class ${this.classCode}!`);
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to seed subjects.'),
    });
  }

  openCreateSubject(): void {
    this.editingSubject.set(null);
    this.subjectForm = { classCode: this.classCode, subjectCode: '', name: '', subjectType: 'THEORY', maxMarks: 100, passingMarks: 33 };
    this.subjectDrawerOpen.set(true);
  }

  openEditSubject(s: SubjectResponse): void {
    this.editingSubject.set(s);
    this.subjectForm = {
      classCode: s.classCode,
      subjectCode: s.subjectCode,
      name: s.name,
      subjectType: s.subjectType,
      maxMarks: s.maxMarks,
      passingMarks: s.passingMarks,
    };
    this.subjectDrawerOpen.set(true);
  }

  saveSubject(): void {
    const editing = this.editingSubject();
    const payload = { ...this.subjectForm, classCode: this.classCode };
    const obs = editing
      ? this.academicService.updateSubject(editing.id, payload)
      : this.academicService.createSubject(payload);

    obs.subscribe({
      next: () => {
        this.toast.success(editing ? 'Subject updated!' : 'Subject added!');
        this.subjectDrawerOpen.set(false);
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save subject.'),
    });
  }

  confirmDeleteSubject(): void {
    const target = this.deletingSubject();
    if (!target) return;
    this.academicService.deleteSubject(target.id).subscribe({
      next: () => {
        this.toast.success('Subject deleted.');
        this.deletingSubject.set(null);
        this.loadAll();
      },
      error: (err) => {
        this.deletingSubject.set(null);
        this.toast.error(err.error?.message || 'Failed to delete subject.');
      },
    });
  }

  openCreateExam(): void {
    this.editingExam.set(null);
    const activeAy = this.academicYears().find((y) => y.active) ?? this.academicYears()[0];
    this.examForm = { academicYearId: activeAy?.id ?? 1, classCode: this.classCode, name: '', examType: 'QUARTERLY', startDate: '', endDate: '' };
    this.examDrawerOpen.set(true);
  }

  openEditExam(e: ExamResponse): void {
    this.editingExam.set(e);
    this.examForm = {
      academicYearId: e.academicYearId,
      classCode: e.classCode,
      name: e.name,
      examType: e.examType,
      startDate: e.startDate ?? '',
      endDate: e.endDate ?? '',
    };
    this.examDrawerOpen.set(true);
  }

  saveExam(): void {
    const editing = this.editingExam();
    const payload = { ...this.examForm, classCode: this.classCode };
    const obs = editing
      ? this.academicService.updateExam(editing.id, payload)
      : this.academicService.createExam(payload);

    obs.subscribe({
      next: () => {
        this.toast.success(editing ? 'Exam updated!' : 'Exam created!');
        this.examDrawerOpen.set(false);
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save exam.'),
    });
  }

  publishExam(e: ExamResponse): void {
    this.academicService.updateExamStatus(e.id, 'PUBLISHED').subscribe({
      next: () => {
        this.toast.success(`Exam "${e.name}" published!`);
        this.loadAll();
      },
    });
  }

  confirmDeleteExam(): void {
    const target = this.deletingExam();
    if (!target) return;
    this.academicService.deleteExam(target.id).subscribe({
      next: () => {
        this.toast.success('Exam deleted.');
        this.deletingExam.set(null);
        this.loadAll();
      },
      error: (err) => {
        this.deletingExam.set(null);
        this.toast.error(err.error?.message || 'Failed to delete exam.');
      },
    });
  }
}
