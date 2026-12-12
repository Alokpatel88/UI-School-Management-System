import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CreateNoticeRequest, NoticeResponse } from '@core/models/school.model';
import { ToastService } from '@core/services/toast.service';
import { ConfirmModalComponent } from '@shared/components/confirm-modal/confirm-modal.component';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { SchoolOpsService } from '../../services/school-ops.service';

@Component({
  selector: 'app-notices',
  standalone: true,
  imports: [DatePipe, FormsModule, SlideDrawerComponent, ConfirmModalComponent],
  templateUrl: './notices.component.html',
  styleUrl: './notices.component.scss',
})
export class NoticesComponent implements OnInit {
  private readonly opsService = inject(SchoolOpsService);
  private readonly toast = inject(ToastService);

  readonly notices = signal<NoticeResponse[]>([]);
  readonly drawerOpen = signal(false);
  readonly editing = signal<NoticeResponse | null>(null);
  readonly deleting = signal<NoticeResponse | null>(null);

  form: CreateNoticeRequest = { title: '', content: '', targetAudience: 'ALL' };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.opsService.listNotices().subscribe({
      next: (res) => this.notices.set(res.data?.content ?? []),
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.form = { title: '', content: '', targetAudience: 'ALL' };
    this.drawerOpen.set(true);
  }

  openEdit(n: NoticeResponse): void {
    this.editing.set(n);
    this.form = { title: n.title, content: n.content, targetAudience: n.targetAudience };
    this.drawerOpen.set(true);
  }

  save(): void {
    const target = this.editing();
    const obs = target
      ? this.opsService.updateNotice(target.id, this.form)
      : this.opsService.createNotice(this.form);

    obs.subscribe({
      next: () => {
        this.toast.success(target ? 'Notice updated!' : 'Notice published!');
        this.drawerOpen.set(false);
        this.load();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save notice.'),
    });
  }

  confirmDelete(): void {
    const target = this.deleting();
    if (!target) return;
    this.opsService.deleteNotice(target.id).subscribe({
      next: () => {
        this.toast.success('Notice deleted.');
        this.deleting.set(null);
        this.load();
      },
      error: (err) => {
        this.deleting.set(null);
        this.toast.error(err.error?.message || 'Failed to delete notice.');
      },
    });
  }
}
