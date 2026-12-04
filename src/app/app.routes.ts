import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { adminGuard } from './core/guards/admin.guard';
import { canDeactivateGuard } from './features/admin/shared/can-deactivate.guard';
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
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
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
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
    path: 'aymanzoghby/login',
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
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'gallery',
        loadComponent: () =>
          import('./features/admin/gallery/gallery-list.component').then(
            (m) => m.GalleryListComponent,
          ),
      },
      {
        path: 'gallery/new',
        loadComponent: () =>
          import('./features/admin/gallery/gallery-create.component').then(
            (m) => m.GalleryCreateComponent,
          ),
      },
      {
        path: 'news',
        loadComponent: () =>
          import('./features/admin/news/news-list.component').then((m) => m.NewsListComponent),
      },
      {
        path: 'news/new',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/news/news-form.component').then((m) => m.NewsFormComponent),
      },
      {
        path: 'news/:id/edit',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/news/news-form.component').then((m) => m.NewsFormComponent),
      },
      {
        path: 'our-pride',
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-list.component').then(
            (m) => m.OurPrideListComponent,
          ),
      },
      {
        path: 'our-pride/new',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-form.component').then(
            (m) => m.OurPrideFormComponent,
          ),
      },
      {
        path: 'our-pride/:id/edit',
        canDeactivate: [canDeactivateGuard],
        loadComponent: () =>
          import('./features/admin/our-pride/our-pride-form.component').then(
            (m) => m.OurPrideFormComponent,
          ),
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
    path: 'teacher-login',
    loadComponent: () =>
      import('./pages/teacher-login/teacher-login.component').then((m) => m.TeacherLoginComponent),
  },
  { path: '**', redirectTo: '' },
];
