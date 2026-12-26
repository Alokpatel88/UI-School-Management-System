import { Routes } from '@angular/router';
import { authGuard } from '@core/auth/auth.guard';
import { roleGuard } from '@core/auth/role.guard';

const SCHOOL_STAFF = ['PRINCIPAL', 'SCHOOL_ADMIN'];
const ACADEMIC_STAFF = ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER'];
const FINANCE_STAFF = ['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT'];
const ALL_TENANT_ROLES = ['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT', 'STUDENT', 'PARENT'];

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('@layouts/public-layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('@features/landing/pages/landing-page/landing-page.component').then(
            (m) => m.LandingPageComponent
          ),
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('@features/auth/pages/login-page/login-page.component').then(
        (m) => m.LoginPageComponent
      ),
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['SUPER_ADMIN'])],
    loadComponent: () =>
      import('@layouts/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'schools', pathMatch: 'full' },
      {
        path: 'schools',
        loadComponent: () =>
          import('@features/super-admin/pages/schools-list/schools-list.component').then(
            (m) => m.SchoolsListComponent
          ),
      },
      {
        path: 'jpql',
        loadComponent: () =>
          import('@features/super-admin/pages/jpql-console/jpql-console.component').then(
            (m) => m.JpqlConsoleComponent
          ),
      },
    ],
  },
  {
    path: 'app',
    canActivate: [authGuard, roleGuard(ALL_TENANT_ROLES)],
    loadComponent: () =>
      import('@layouts/dashboard-layout/dashboard-layout.component').then(
        (m) => m.DashboardLayoutComponent
      ),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        canActivate: [roleGuard(ALL_TENANT_ROLES)],
        loadComponent: () =>
          import('@features/dashboard/pages/school-dashboard/school-dashboard.component').then(
            (m) => m.SchoolDashboardComponent
          ),
      },
      {
        path: 'notices',
        canActivate: [roleGuard(ALL_TENANT_ROLES)],
        loadComponent: () =>
          import('@features/school-ops/pages/notices/notices.component').then(
            (m) => m.NoticesComponent
          ),
      },
      {
        path: 'classes',
        canActivate: [roleGuard(ACADEMIC_STAFF)],
        loadComponent: () =>
          import('@features/students/pages/classes-page/classes-page.component').then(
            (m) => m.ClassesPageComponent
          ),
      },
      {
        path: 'sessions',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'])],
        loadComponent: () =>
          import('@features/sessions/pages/sessions-page/sessions-page.component').then(
            (m) => m.SessionsPageComponent
          ),
      },
      {
        path: 'students',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT'])],
        loadComponent: () =>
          import('@features/students/pages/student-list/student-list.component').then(
            (m) => m.StudentListComponent
          ),
      },
      {
        path: 'students/:id/overview',
        canActivate: [roleGuard(ALL_TENANT_ROLES)],
        loadComponent: () =>
          import('@features/students/pages/student-overview/student-overview.component').then(
            (m) => m.StudentOverviewComponent
          ),
      },
      {
        path: 'attendance',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'])],
        loadComponent: () =>
          import('@features/students/pages/attendance-page/attendance-page.component').then(
            (m) => m.AttendancePageComponent
          ),
      },
      {
        path: 'academics/subjects-exams',
        canActivate: [roleGuard(ACADEMIC_STAFF)],
        loadComponent: () =>
          import('@features/academics/pages/subjects-exams/subjects-exams.component').then(
            (m) => m.SubjectsExamsComponent
          ),
      },
      {
        path: 'academics/results',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT', 'PARENT'])],
        loadComponent: () =>
          import('@features/academics/pages/results-page/results-page.component').then(
            (m) => m.ResultsPageComponent
          ),
      },
      {
        path: 'staff/teachers',
        canActivate: [roleGuard(SCHOOL_STAFF)],
        loadComponent: () =>
          import('@features/staff/pages/teachers-page/teachers-page.component').then(
            (m) => m.TeachersPageComponent
          ),
      },
      {
        path: 'staff/payroll',
        canActivate: [roleGuard(FINANCE_STAFF)],
        loadComponent: () =>
          import('@features/staff/pages/payroll-page/payroll-page.component').then(
            (m) => m.PayrollPageComponent
          ),
      },
      {
        path: 'fees/structures',
        canActivate: [roleGuard(FINANCE_STAFF)],
        loadComponent: () =>
          import('@features/fees/pages/fee-structures/fee-structures.component').then(
            (m) => m.FeeStructuresComponent
          ),
      },
      {
        path: 'fees/ledgers',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'ACCOUNTANT', 'PARENT'])],
        loadComponent: () =>
          import('@features/fees/pages/fee-ledgers/fee-ledgers.component').then(
            (m) => m.FeeLedgersComponent
          ),
      },
      {
        path: 'fees/reports',
        canActivate: [roleGuard(FINANCE_STAFF)],
        loadComponent: () =>
          import('@features/fees/pages/fee-reports/fee-reports.component').then(
            (m) => m.FeeReportsComponent
          ),
      },
      {
        path: 'notifications',
        canActivate: [roleGuard(['PRINCIPAL', 'SCHOOL_ADMIN', 'TEACHER', 'ACCOUNTANT'])],
        loadComponent: () =>
          import('@features/notifications/pages/notifications-page/notifications-page.component').then(
            (m) => m.NotificationsPageComponent
          ),
      },
      {
        path: 'users',
        canActivate: [roleGuard(SCHOOL_STAFF)],
        loadComponent: () =>
          import('@features/school-ops/pages/users-page/users-page.component').then(
            (m) => m.UsersPageComponent
          ),
      },
      {
        path: 'academic-years',
        canActivate: [roleGuard(SCHOOL_STAFF)],
        loadComponent: () =>
          import('@features/school-ops/pages/academic-years/academic-years.component').then(
            (m) => m.AcademicYearsComponent
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
