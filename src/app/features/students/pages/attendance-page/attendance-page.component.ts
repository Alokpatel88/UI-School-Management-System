import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ClassMonthlyAttendanceReport,
  LowAttendanceAlertResponse,
  SchoolClassResponse,
  StudentResponse,
} from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { StudentService } from '../../services/student.service';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  templateUrl: './attendance-page.component.html',
  styleUrl: './attendance-page.component.scss',
})
export class AttendancePageComponent implements OnInit {
  private readonly studentService = inject(StudentService);
  private readonly toast = inject(ToastService);

  readonly activeTab = signal<'REGISTER' | 'MONTHLY' | 'ALERTS'>('REGISTER');
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly students = signal<StudentResponse[]>([]);
  readonly statusMap = signal<Record<number, string>>({});
  readonly monthlyReport = signal<ClassMonthlyAttendanceReport | null>(null);
  readonly lowAlerts = signal<LowAttendanceAlertResponse[]>([]);
  readonly saving = signal(false);

  selectedClassCode = '10';
  attendanceDate = new Date().toISOString().slice(0, 10);
  sessionId: number | null = null;
  reportMonth = new Date().getMonth() + 1;
  reportYear = new Date().getFullYear();
  threshold = 75;

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.classes.set(list);
        if (list.length > 0) this.selectedClassCode = list[0].classCode;
        this.loadRegister();
      },
    });
  }

  switchTab(tab: 'REGISTER' | 'MONTHLY' | 'ALERTS'): void {
    this.activeTab.set(tab);
    if (tab === 'MONTHLY') this.loadMonthlyReport();
    if (tab === 'ALERTS') this.loadLowAlerts();
  }

  loadRegister(): void {
    if (!this.selectedClassCode) return;
    this.studentService.listStudentsByClass(this.selectedClassCode, undefined, 'ACTIVE').subscribe({
      next: (res) => {
        const list = res.data?.content ?? [];
        this.students.set(list);
        const map: Record<number, string> = {};
        for (const s of list) map[s.id] = 'PRESENT';
        this.studentService.getClassAttendance(this.selectedClassCode, this.attendanceDate).subscribe({
          next: (att) => {
            for (const a of att.data ?? []) map[a.studentId] = a.status;
            this.statusMap.set({ ...map });
          },
          error: () => this.statusMap.set(map),
        });
      },
    });
  }

  setStatus(studentId: number, status: string): void {
    this.statusMap.update((m) => ({ ...m, [studentId]: status }));
  }

  saveAttendance(): void {
    const records = this.students().map((s) => ({
      studentId: s.id,
      status: this.statusMap()[s.id] || 'PRESENT',
    }));
    if (records.length === 0) return;

    this.saving.set(true);
    const payload = {
      classCode: this.selectedClassCode,
      attendanceDate: this.attendanceDate,
      sessionId: this.sessionId || null,
      records,
    };
    const obs = this.sessionId
      ? this.studentService.markSessionAttendance(this.sessionId, payload)
      : this.studentService.markBulkAttendance(payload);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Attendance saved! Parent absence alerts triggered automatically.');
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err.error?.message || 'Failed to save attendance.');
      },
    });
  }

  loadMonthlyReport(): void {
    this.studentService
      .getClassMonthlyReport(this.selectedClassCode, this.reportMonth, this.reportYear, this.threshold)
      .subscribe({
        next: (res) => this.monthlyReport.set(res.data ?? null),
      });
  }

  loadLowAlerts(): void {
    this.studentService.getLowAttendanceAlerts(this.threshold).subscribe({
      next: (res) => this.lowAlerts.set(res.data ?? []),
    });
  }
}
