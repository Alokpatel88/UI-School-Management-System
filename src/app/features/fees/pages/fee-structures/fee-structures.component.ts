import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CreateFeeStructureRequest, FeeStructureResponse } from '@core/models/fee.model';
import { AcademicYearResponse } from '@core/models/school.model';
import { SchoolClassResponse } from '@core/models/student.model';
import { ToastService } from '@core/services/toast.service';
import { SchoolOpsService } from '@features/school-ops/services/school-ops.service';
import { StudentService } from '@features/students/services/student.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { InrCurrencyPipe } from '@shared/pipes/inr-currency.pipe';
import { FeeService } from '../../services/fee.service';

@Component({
  selector: 'app-fee-structures',
  standalone: true,
  imports: [
    FormsModule,
    SkeletonLoaderComponent,
    SlideDrawerComponent,
    ConfirmModalComponent,
    InrCurrencyPipe,
  ],
  templateUrl: './fee-structures.component.html',
  styleUrl: './fee-structures.component.scss',
})
export class FeeStructuresComponent implements OnInit {
  private readonly feeService = inject(FeeService);
  private readonly studentService = inject(StudentService);
  private readonly opsService = inject(SchoolOpsService);
  private readonly toast = inject(ToastService);

  readonly structures = signal<FeeStructureResponse[]>([]);
  readonly classes = signal<SchoolClassResponse[]>([]);
  readonly academicYears = signal<AcademicYearResponse[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);

  readonly drawerOpen = signal(false);
  readonly editing = signal<FeeStructureResponse | null>(null);
  readonly deleting = signal<FeeStructureResponse | null>(null);

  form: CreateFeeStructureRequest = {
    academicYearId: 1,
    classId: '10',
    feeType: 'TUITION',
    amount: 5000,
    frequency: 'QUARTERLY',
  };

  ngOnInit(): void {
    this.studentService.listClasses().subscribe({
      next: (res) => this.classes.set(res.data ?? []),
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
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.feeService.listFeeStructures().subscribe({
      next: (res) => {
        this.structures.set(res.data ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openCreate(): void {
    this.editing.set(null);
    const activeAy = this.academicYears().find((y) => y.active) ?? this.academicYears()[0];
    this.form = {
      academicYearId: activeAy?.id ?? 1,
      classId: this.classes()[0]?.classCode ?? '10',
      feeType: 'TUITION',
      amount: 5000,
      frequency: 'QUARTERLY',
    };
    this.drawerOpen.set(true);
  }

  openEdit(s: FeeStructureResponse): void {
    this.editing.set(s);
    this.form = {
      academicYearId: s.academicYearId,
      classId: s.classId,
      feeType: s.feeType,
      amount: s.amount,
      frequency: s.frequency,
    };
    this.drawerOpen.set(true);
  }

  save(): void {
    this.saving.set(true);
    const target = this.editing();
    const obs = target
      ? this.feeService.updateFeeStructure(target.id, this.form)
      : this.feeService.createFeeStructure(this.form);

    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(target ? 'Fee structure updated!' : 'Fee structure created!');
        this.drawerOpen.set(false);
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err.error?.message || 'Failed to save fee structure.');
      },
    });
  }

  confirmDelete(): void {
    const target = this.deleting();
    if (!target) return;
    this.feeService.deleteFeeStructure(target.id).subscribe({
      next: () => {
        this.toast.success('Fee structure deleted.');
        this.deleting.set(null);
        this.load();
      },
      error: (err) => {
        this.deleting.set(null);
        this.toast.error(err.error?.message || 'Failed to delete fee structure.');
      },
    });
  }
}
