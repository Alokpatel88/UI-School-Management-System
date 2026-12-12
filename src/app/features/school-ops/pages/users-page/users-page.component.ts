import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CreateUserRequest, UserResponse } from '@core/models/auth.model';
import { ToastService } from '@core/services/toast.service';
import { SlideDrawerComponent } from '@shared/components/slide-drawer/slide-drawer.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { UserAdminService } from '../../services/user-admin.service';

@Component({
  selector: 'app-users-page',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent, SlideDrawerComponent],
  templateUrl: './users-page.component.html',
  styleUrl: './users-page.component.scss',
})
export class UsersPageComponent implements OnInit {
  private readonly userService = inject(UserAdminService);
  private readonly toast = inject(ToastService);

  readonly users = signal<UserResponse[]>([]);
  readonly drawerOpen = signal(false);
  readonly editingUser = signal<UserResponse | null>(null);

  form: CreateUserRequest = { username: '', email: '', password: '', role: 'TEACHER' };

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.userService.listUsers().subscribe({
      next: (res) => this.users.set(res.data?.content ?? []),
    });
  }

  openCreate(): void {
    this.editingUser.set(null);
    this.form = { username: '', email: '', password: '', role: 'TEACHER' };
    this.drawerOpen.set(true);
  }

  openEdit(u: UserResponse): void {
    this.editingUser.set(u);
    this.form = {
      username: u.username,
      email: u.email,
      password: '',
      role: (u.role === 'SUPER_ADMIN' ? 'SCHOOL_ADMIN' : u.role),
    };
    this.drawerOpen.set(true);
  }

  save(): void {
    const editing = this.editingUser();
    if (editing) {
      this.userService
        .updateUser(editing.id, {
          username: this.form.username,
          role: this.form.role,
          enabled: editing.enabled,
          locked: editing.locked,
        })
        .subscribe({
          next: () => {
            this.toast.success('User updated!');
            this.drawerOpen.set(false);
            this.load();
          },
          error: (err) => this.toast.error(err.error?.message || 'Failed to update user.'),
        });
    } else {
      this.userService.createUser(this.form).subscribe({
        next: () => {
          this.toast.success(`Login created for ${this.form.email} (${this.form.role})`);
          this.drawerOpen.set(false);
          this.load();
        },
        error: (err) => this.toast.error(err.error?.message || 'Failed to create user.'),
      });
    }
  }

  toggle(u: UserResponse): void {
    this.userService.toggleUserStatus(u.id, !u.enabled).subscribe({
      next: () => {
        this.toast.success(u.enabled ? 'User disabled' : 'User enabled');
        this.load();
      },
    });
  }
}
