import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { adminGuard } from './core/guards/admin.guard';
import { roleGuard } from './core/guards/role.guard';
import { canDeactivateGuard } from './features/admin/shared/can-deactivate.guard';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  // {
  //   path: 'student-portal',
  //   loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
  // },
  // {
  //   path: 'parent-portal',
  //   loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
  // },
  // {
  //   path: 'teacher-portal',
  //   loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
  //   children: [
  //     {
  //       path: 'attendance',
  //       loadComponent: () =>
  //         import('./features/teacher/attendance/attendance.component').then(
  //           (m) => m.AttendanceComponent,
  //         ),
  //     },
  //   ],
  // },
  // { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '',component: HomeComponent, pathMatch: 'full' },
   {
    path: 'student-portal',
    canActivate: [roleGuard], data: { roles: ['Student'], deniedMessage: 'هذا ليس حساب طالب' },
    loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
  },
  {
    path: 'parent-portal',
    canActivate: [roleGuard], data: { roles: ['Parent'], deniedMessage: 'هذا ليس حساب ولي أمر' },
    loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
  },
  {
    path: 'teacher-portal',
    canActivate: [roleGuard], data: { roles: ['Teacher'], deniedMessage: 'هذا ليس حساب معلم' },
    loadComponent: () => import('./pages/portal/portal.component').then((m) => m.PortalComponent),
    children: [
      {
        path: 'attendance',
        loadComponent: () =>
          import('./features/teacher/attendance/attendance.component').then(
            (m) => m.AttendanceComponent,
          ),
      },
    ],
  },
  // {
  //   path: 'home',
  //   loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
  // },
  {
    path: 'home', redirectTo: '', pathMatch: 'full'
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'news',
    loadComponent: () => import('./pages/news/news.component').then((m) => m.NewsComponent),
  },
  {
    path: 'news/:id',
    loadComponent: () =>
      import('./pages/news/news-detail.component').then((m) => m.NewsDetailComponent),
  },
  {
    path: 'pride',
    loadComponent: () => import('./pages/pride/pride.component').then((m) => m.PrideComponent),
  },
  {
    path: 'pride/:id',
    loadComponent: () =>
      import('./pages/pride/pride-detail.component').then((m) => m.PrideDetailComponent),
  },
  {
    path: 'gallery',
    loadComponent: () =>
      import('./pages/gallery/gallery.component').then((m) => m.GalleryComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./pages/faq/faq.component').then((m) => m.FaqComponent),
  },
  {
    path: 'services/support',
    loadComponent: () =>
      import('./pages/support/support.component').then((m) => m.SupportComponent),
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./pages/student-registration/student-registration.component').then(
        (m) => m.StudentRegistrationComponent,
      ),
  },
  {
    path: 'special-education',
    loadComponent: () =>
      import('./pages/special-education/special-education.component').then(
        (m) => m.SpecialEducationComponent,
      ),
  },
  {
    path: 'careers',
    loadComponent: () =>
      import('./pages/careers/careers.component').then((m) => m.CareersComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password.component').then(
        (m) => m.ForgotPasswordComponent,
      ),
  },
  {
    path: 'verify-otp',
    loadComponent: () =>
      import('./features/auth/verify-otp/verify-otp.component').then((m) => m.VerifyOtpComponent),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password.component').then(
        (m) => m.ResetPasswordComponent,
      ),
  },
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email/verify-email.component').then(
        (m) => m.VerifyEmailComponent,
      ),
  },
  {
    path: 'account/change-password',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/account/change-password/change-password.component').then(
        (m) => m.ChangePasswordComponent,
      ),
  },
  {
    path: 'account/delete-account',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/account/delete-account/delete-account.component').then(
        (m) => m.DeleteAccountComponent,
      ),
  },
  {
    path: 'imn/login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/admin/auth/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin/forgot-password',
    loadComponent: () =>
      import('./admin/forgot-password/admin-forgot-password.component').then(
        (m) => m.AdminForgotPasswordComponent,
      ),
  },
  {
    path: 'admin/reset-password',
    loadComponent: () =>
      import('./admin/reset-password/admin-reset-password.component').then(
        (m) => m.AdminResetPasswordComponent,
      ),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/layout/admin-layout.component').then((m) => m.AdminLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./features/admin/calendar/calendar.component').then((m) => m.CalendarComponent),
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./features/admin/students/students.component').then((m) => m.StudentsComponent),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import('./features/admin/payments/payments.component').then((m) => m.PaymentsComponent),
      },
      { path: 'fee-items', loadComponent: () => import('./features/admin/fee-items/fee-items.component').then(m => m.FeeItemsComponent) },
      {
        path: 'parents',
        loadComponent: () => import('./features/admin/parents/parents.component').then((m) => m.ParentsComponent),
      },
      {
        path: 'gallery',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        loadComponent: () =>
          import('./features/admin/gallery/gallery-list.component').then(
            (m) => m.GalleryListComponent,
          ),
      },
      {
        path: 'gallery/new',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        loadComponent: () =>
          import('./features/admin/gallery/gallery-create.component').then(
            (m) => m.GalleryCreateComponent,
          ),
      },
      {
        path: 'news',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        loadComponent: () =>
          import('./features/admin/news/news-list.component').then((m) => m.NewsListComponent),
      },
      {
        path: 'news/new',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/news/news-form.component').then((m) => m.NewsFormComponent),
      },
      {
        path: 'news/:id/edit',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/news/news-form.component').then((m) => m.NewsFormComponent),
      },
      {
        path: 'our-pride',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-list.component').then(
            (m) => m.OurPrideListComponent,
          ),
      },
      {
        path: 'our-pride/new',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-form.component').then(
            (m) => m.OurPrideFormComponent,
          ),
      },
      {
        path: 'our-pride/:id/edit',
        canActivate: [roleGuard], data: { roles: ['SuperAdmin'] },
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-form.component').then(
            (m) => m.OurPrideFormComponent,
          ),
      },
      {
        path: 'our-team',
        loadComponent: () =>
          import('./features/admin/our-team/our-team-list.component')
            .then((m) => m.OurTeamListComponent),
      },
      {
        path: 'our-team/new',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-team/our-team-form.component')
            .then((m) => m.OurTeamFormComponent),
      },
      {
        path: 'our-team/:id/edit',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-team/our-team-form.component')
            .then((m) => m.OurTeamFormComponent),
      },
      {
        path: 'account/change-password',
          loadComponent: () =>
          import('./features/admin/account/change-password.component').then(
            (m) => m.AdminChangePasswordComponent,
   ),
      },
      {
        path: 'account/delete-account',
        loadComponent: () =>
          import('./features/admin/account/delete-account.component').then(
            (m) => m.AdminDeleteAccountComponent,
          ),
      },
    ],
  },
  {
  path: 'team',
  loadComponent: () =>
    import('./pages/team/team.component').then((m) => m.TeamComponent),
},
{
  path: 'team/:id',
  loadComponent: () =>
    import('./pages/team/team-detail.component').then(
      (m) => m.TeamDetailComponent,
    ),
},

  // {
  //   path: 'teacher-login',
  //   loadComponent: () =>
  //     import('./pages/teacher-login/teacher-login.component').then((m) => m.TeacherLoginComponent),
  // },
  
  { path: '**', redirectTo: '' },
];
