import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
import { passwordMatchValidator } from '../../../shared/validators/password-match.validator';
@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css',
})
export class ChangePasswordComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly state = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  readonly loading = signal(false);
  readonly form = this.fb.group(
    {
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator('newPassword', 'confirmPassword') },
  );
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.auth.logout().subscribe({
          complete: () => {
            this.state.clear();
            void this.router.navigateByUrl('/login');
            this.toastr.success('تم تغيير كلمة المرور، يرجى تسجيل الدخول مجددًا.');
          },
        });
      },
      error: () => this.toastr.error('تعذر تغيير كلمة المرور.'),
      complete: () => this.loading.set(false),
    });
  }
}
