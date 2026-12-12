import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AcademicYearResponse, CreateAcademicYearRequest } from '@core/models/school.model';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { SchoolOpsService } from '../../services/school-ops.service';

@Component({
  selector: 'app-academic-years',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, SlideDrawerComponent, ConfirmModalComponent],
  templateUrl: './academic-years.component.html',
  styleUrl: './academic-years.component.scss',
})
export class AcademicYearsComponent implements OnInit {
  private readonly opsService = inject(SchoolOpsService);
  private readonly toast = inject(ToastService);

  readonly years = signal<AcademicYearResponse[]>([]);
  readonly drawerOpen = signal(false);
  readonly editing = signal<AcademicYearResponse | null>(null);
  readonly deleting = signal<AcademicYearResponse | null>(null);

  form: CreateAcademicYearRequest = { name: '2026-2027', startDate: '2026-04-01', endDate: '2027-03-31', active: true };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.opsService.listAcademicYears().subscribe({
      next: (res) => this.years.set(res.data ?? []),
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.form = { name: '2026-2027', startDate: '2026-04-01', endDate: '2027-03-31', active: true };
    this.drawerOpen.set(true);
  }

  openEdit(y: AcademicYearResponse): void {
    this.editing.set(y);
    this.form = { name: y.name, startDate: y.startDate, endDate: y.endDate, active: y.active };
    this.drawerOpen.set(true);
  }

  save(): void {
    const target = this.editing();
    const obs = target
      ? this.opsService.updateAcademicYear(target.id, this.form)
      : this.opsService.createAcademicYear(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(target ? 'Academic session updated!' : 'Academic session created!');
        this.drawerOpen.set(false);
        this.load();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save academic year.'),
    });
  }

  confirmDelete(): void {
    const target = this.deleting();
    if (!target) return;
    this.opsService.deleteAcademicYear(target.id).subscribe({
      next: () => {
        this.toast.success('Academic session deleted.');
        this.deleting.set(null);
        this.load();
      },
      error: (err) => {
        this.deleting.set(null);
        this.toast.error(err.error?.message || 'Failed to delete academic year.');
      },
    });
  }
}
