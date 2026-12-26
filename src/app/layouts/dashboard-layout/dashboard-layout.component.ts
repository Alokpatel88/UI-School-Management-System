import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { ThemeService } from '@core/services/theme.service';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: string[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const ALL_NAV_GROUPS: NavGroup[] = [
  {
    title: 'Platform',
    items: [
      { label: 'Schools Registry', route: '/admin/schools', icon: '🏫', roles: ['SUPER_ADMIN'] },
      { label: 'JPQL Query', route: '/admin/jpql', icon: '🗃️', roles: ['SUPER_ADMIN'] },
    ],
  },
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', route: '/app/dashboard', icon: '📊', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT', 'PARENT'] },
      { label: 'Notice Board', route: '/app/notices', icon: '📢', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT', 'PARENT'] },
    ],
  },
  {
    title: 'Academics',
    items: [
      { label: 'Classes & Sections', route: '/app/classes', icon: '🏛️', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER'] },
      { label: 'Sessions Timetable', route: '/app/sessions', icon: '🗓️', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
      { label: 'Students & Vault', route: '/app/students', icon: '🎓', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT'] },
      { label: 'Smart Attendance', route: '/app/attendance', icon: '✅', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
      { label: 'Subjects & Exams', route: '/app/academics/subjects-exams', icon: '📚', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER'] },
      { label: 'Marks & Results', route: '/app/academics/results', icon: '🏆', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'] },
    ],
  },
  {
    title: 'Finance & Payroll',
    items: [
      { label: 'Fee Structures', route: '/app/fees/structures', icon: '🧾', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT'] },
      { label: 'Fee Ledgers & Pay', route: '/app/fees/ledgers', icon: '💳', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT', 'PARENT'] },
      { label: 'Fee Reports & Rules', route: '/app/fees/reports', icon: '📈', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT'] },
      { label: 'Teacher Payroll', route: '/app/staff/payroll', icon: '💼', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT'] },
    ],
  },
  {
    title: 'Administration',
    items: [
      { label: 'Teachers & Staff', route: '/app/staff/teachers', icon: '👩‍🏫', roles: ['PRINCIPAL', 'SCHOOL_ADMIN'] },
      { label: 'Notifications Center', route: '/app/notifications', icon: '🔔', roles: ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT'] },
      { label: 'Users & Roles', route: '/app/users', icon: '🔐', roles: ['PRINCIPAL', 'SCHOOL_ADMIN'] },
      { label: 'Academic Years', route: '/app/academic-years', icon: '📅', roles: ['PRINCIPAL', 'SCHOOL_ADMIN'] },
    ],
  },
];

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './dashboard-layout.component.html',
  styleUrl: './dashboard-layout.component.scss',
})
export class DashboardLayoutComponent {
  readonly auth = inject(AuthService);
  readonly themeService = inject(ThemeService);
  readonly mobileMenuOpen = signal(false);
  readonly sidebarCollapsed = signal(localStorage.getItem('sms_sidebar_collapsed') === 'true');

  readonly navGroups = computed<NavGroup[]>(() => {
    const role = this.auth.role();
    return ALL_NAV_GROUPS
      .map((g) => ({
        title: g.title,
        items: g.items.filter((item) => item.roles.includes(role)),
      }))
      .filter((g) => g.items.length > 0);
  });

  toggleCollapse(): void {
    const next = !this.sidebarCollapsed();
    this.sidebarCollapsed.set(next);
    localStorage.setItem('sms_sidebar_collapsed', String(next));
  }
}
