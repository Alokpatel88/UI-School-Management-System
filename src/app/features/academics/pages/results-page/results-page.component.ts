import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClassResultSheetResponse, ExamResponse, SubjectResponse } from '@core/models/academic.model';
import { SchoolClassResponse, StudentResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { StudentService } from '@features/students/services/student.service';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { AcademicService } from '../../services/academic.service';

@Component({
  selector: 'app-results-page',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  templateUrl: './results-page.component.html',
  styleUrl: './results-page.component.scss',
})
export class ResultsPageComponent implements OnInit {
  private readonly academicService = inject(AcademicService);
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  classCode = '10';
  selectedExamId: number | null = null;
  selectedSubjectId: number | null = null;

  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly exams = signal<ExamResponse[]>([]);
  readonly subjects = signal<SubjectResponse[]>([]);
  readonly students = signal<StudentResponse[]>([]);
  readonly marksMap = signal<Record<number, number>>({});
  readonly meritSheet = signal<ClassResultSheetResponse | null>(null);

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.classes.set(list);
        if (list.length > 0) this.classCode = list[0].classCode;
        this.loadClassData();
      },
      error: () => this.loadClassData(),
    });
  }

  loadClassData(): void {
    this.academicService.listExams(this.classCode).subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.exams.set(list);
        this.selectedExamId = list[0]?.id ?? null;
        if (this.selectedExamId) this.loadMeritList();
      },
    });
    this.academicService.listSubjects(this.classCode).subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.subjects.set(list);
        this.selectedSubjectId = list[0]?.id ?? null;
      },
    });
    this.studentService.listStudentsByClass(this.classCode, undefined, 'ACTIVE').subscribe({
      next: (res) => {
        const list = res.data?.content ?? [];
        this.students.set(list);
        const m: Record<number, number> = {};
        for (const s of list) m[s.id] = 0;
        this.marksMap.set(m);
      },
    });
  }

  setMark(studentId: number, val: number): void {
    this.marksMap.update((m) => ({ ...m, [studentId]: Number(val) || 0 }));
  }

  saveMarks(): void {
    if (!this.selectedExamId || !this.selectedSubjectId) {
      this.toast.warning('Select an Exam and Subject first.');
      return;
    }
    const entries = this.students().map((s) => ({
      studentId: s.id,
      marksObtained: this.marksMap()[s.id] ?? 0,
      absent: false,
    }));
    this.academicService
      .saveBulkMarks({ examId: this.selectedExamId, subjectId: this.selectedSubjectId, entries })
      .subscribe({
        next: () => {
          this.toast.success('Marks saved & CBSE grades calculated!');
          this.loadMeritList();
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to save marks.'),
      });
  }

  loadMeritList(): void {
    if (!this.selectedExamId) return;
    this.academicService.getClassResultSheet(this.classCode, this.selectedExamId).subscribe({
      next: (res) => this.meritSheet.set(res.data ?? null),
    });
  }
}
