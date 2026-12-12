import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SubjectResponse } from '@core/models/academic.model';
import { SessionRequest, SessionResponse } from '@core/models/session.model';
import { TeacherResponse } from '@core/models/staff.model';
import { SchoolClassResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { AcademicService } from '@features/academics/services/academic.service';
import { StaffService } from '@features/staff/services/staff.service';
import { StudentService } from '@features/students/services/student.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-sessions-page',
  standalone: true,
  imports: [
    FormsModule,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    ConfirmModalComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './sessions-page.component.html',
  styleUrl: './sessions-page.component.scss',
})
export class SessionsPageComponent implements OnInit {
  private readonly sessionService = inject(SessionService);
  private readonly studentService = inject(StudentService);
  private readonly staffService = inject(StaffService);
  private readonly academicService = inject(AcademicService);
  private readonly toast = inject(ToastService);

  readonly sessions = signal<SessionResponse[]>([]);
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly teachers = signal<TeacherResponse[]>([]);
  readonly subjects = signal<SubjectResponse[]>([]);
  readonly loading = signal(true);

  // Add / Edit Session Drawer
  readonly formDrawerOpen = signal(false);
  readonly editingSession = signal<SessionResponse | null>(null);
  readonly saving = signal(false);

  // Reschedule Drawer
  readonly rescheduleDrawerOpen = signal(false);
  readonly reschedulingSession = signal<SessionResponse | null>(null);

  // Delete Confirm Modal
  readonly deletingSession = signal<SessionResponse | null>(null);

  // Filters
  classFilter = '';
  statusFilter = '';
  fromDate = '';

  form: SessionRequest = this.emptyForm();

  rescheduleForm = {
    newDate: new Date().toISOString().slice(0, 10),
    newStartTime: '10:00',
    newEndTime: '11:00',
    newTeacherId: null as number | null,
    newClassroom: '',
    reason: '',
  };

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.classes.set(list);
        if (list.length > 0 && !this.form.classCode) {
          this.form.classCode = list[0].classCode;
          this.loadSubjectsForClass(list[0].classCode);
        }
      },
      error: () => {},
    });
    this.staffService.listTeachers('ACTIVE').subscribe({
      next: (res) => {
        const list = res.data?.content ?? [];
        this.teachers.set(list);
        if (list.length > 0 && !this.form.teacherId) this.form.teacherId = list[0].id;
      },
      error: () => {},
    });
    this.loadSessions();
  }

  teacherName(teacherId: number): string {
    const found = this.teachers().find((t) => t.id === teacherId);
    return found ? found.fullName : `Teacher #${teacherId}`;
  }

  loadSubjectsForClass(classCode: string): void {
    if (!classCode) return;
    this.academicService.listSubjects(classCode).subscribe({
      next: (res) => this.subjects.set(res.data ?? []),
      error: () => this.subjects.set([]),
    });
  }

  loadSessions(): void {
    this.loading.set(true);
    this.sessionService
      .listSessions(
        this.classFilter.trim() || undefined,
        undefined,
        this.statusFilter || undefined,
        this.fromDate || undefined
      )
      .subscribe({
        next: (res) => {
          this.sessions.set(res.data?.content ?? []);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  openCreate(): void {
    this.editingSession.set(null);
    this.form = this.emptyForm();
    if (this.form.classCode) this.loadSubjectsForClass(this.form.classCode);
    this.formDrawerOpen.set(true);
  }

  openEdit(s: SessionResponse): void {
    this.editingSession.set(s);
    this.form = {
      academicYearId: s.academicYearId ?? null,
      classCode: s.classCode,
      section: s.section ?? 'A',
      batchName: s.batchName ?? '',
      subjectId: s.subjectId ?? null,
      teacherId: s.teacherId,
      classroom: s.classroom ?? '',
      sessionDate: s.sessionDate,
      startTime: s.startTime.slice(0, 5),
      endTime: s.endTime.slice(0, 5),
      remarks: s.remarks ?? '',
    };
    this.loadSubjectsForClass(s.classCode);
    this.formDrawerOpen.set(true);
  }

  saveSession(): void {
    this.saving.set(true);
    const editing = this.editingSession();
    const obs = editing
      ? this.sessionService.updateSession(editing.id, this.form)
      : this.sessionService.createSession(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(editing ? 'Session updated!' : 'Class session scheduled!');
        this.formDrawerOpen.set(false);
        this.loadSessions();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err.error?.message || 'Schedule conflict or invalid time range.');
      },
    });
  }

  openReschedule(s: SessionResponse): void {
    this.reschedulingSession.set(s);
    this.rescheduleForm = {
      newDate: s.sessionDate,
      newStartTime: s.startTime.slice(0, 5),
      newEndTime: s.endTime.slice(0, 5),
      newTeacherId: s.teacherId,
      newClassroom: s.classroom ?? '',
      reason: '',
    };
    this.rescheduleDrawerOpen.set(true);
  }

  submitReschedule(): void {
    const target = this.reschedulingSession();
    if (!target) return;
    this.sessionService
      .rescheduleSession(target.id, {
        newDate: this.rescheduleForm.newDate,
        newStartTime: this.rescheduleForm.newStartTime,
        newEndTime: this.rescheduleForm.newEndTime,
        newTeacherId: this.rescheduleForm.newTeacherId || undefined,
        newClassroom: this.rescheduleForm.newClassroom || undefined,
        reason: this.rescheduleForm.reason || 'Rescheduled',
      })
      .subscribe({
        next: () => {
          this.toast.success('Session rescheduled & history linked!');
          this.rescheduleDrawerOpen.set(false);
          this.loadSessions();
        },
        error: (err) => this.toast.error(err.error?.message || 'Could not reschedule session.'),
      });
  }

  markCompleted(s: SessionResponse): void {
    this.sessionService.updateStatus(s.id, 'COMPLETED').subscribe({
      next: () => {
        this.toast.success('Session marked COMPLETED.');
        this.loadSessions();
      },
    });
  }

  cancelSession(s: SessionResponse): void {
    this.sessionService.cancelSession(s.id, { reason: 'Cancelled by staff' }).subscribe({
      next: () => {
        this.toast.success('Session cancelled.');
        this.loadSessions();
      },
      error: (err) => this.toast.error(err.error?.message || 'Could not cancel session.'),
    });
  }

  confirmDelete(): void {
    const target = this.deletingSession();
    if (!target) return;
    this.sessionService.deleteSession(target.id).subscribe({
      next: () => {
        this.toast.success('Session deleted.');
        this.deletingSession.set(null);
        this.loadSessions();
      },
      error: (err) => {
        this.deletingSession.set(null);
        this.toast.error(err.error?.message || 'Could not delete session (it may have linked attendance).');
      },
    });
  }

  private emptyForm(): SessionRequest {
    return {
      classCode: this.classes()[0]?.classCode ?? '10',
      section: 'A',
      subjectId: null,
      teacherId: this.teachers()[0]?.id ?? 1,
      classroom: 'Room 101',
      sessionDate: new Date().toISOString().slice(0, 10),
      startTime: '09:00',
      endTime: '10:00',
      remarks: '',
    };
  }
}
