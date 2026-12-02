import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
@Component({
  selector: 'app-admin-login-new',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.css',
})
export class AdminLoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly state = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastr = inject(ToastrService);
  readonly loading = signal(false);
  readonly form = this.fb.group({
    nationalID: ['', [Validators.required, Validators.pattern(/^[12]\d{9}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });
  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        if (this.state.isAdmin()) {
          void this.router.navigateByUrl(
            this.route.snapshot.queryParamMap.get('returnUrl') || '/admin/dashboard',
          );
        } else {
          this.toastr.warning('ليس لديك صلاحية الوصول للوحة الإدارة');
          this.auth.logout().subscribe();
        }
      },
      error: () => this.toastr.error('بيانات الدخول غير صحيحة'),
      complete: () => this.loading.set(false),
    });
  }
}
