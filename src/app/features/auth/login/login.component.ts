import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/auth/auth.service';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastr = inject(ToastrService);
  readonly loading = signal(false);
  readonly form = this.fb.group({
    nationalID: ['', [Validators.required, Validators.pattern(/^[12]\d{9}$/)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });
  submit(): void {
  if (this.form.invalid) {
    this.form.markAllAsTouched();
    return;
  }

  this.loading.set(true);

  this.auth.login(this.form.getRawValue()).subscribe({
    next: () => {
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? this.auth.defaultRoute();

      void this.router.navigateByUrl(returnUrl);
    },

    error: (error) => {
      if (error.status === 401) {
        this.toastr.error(
          'رقم الهوية أو كلمة المرور غير صحيحة.',
        );
      }
    },

    complete: () => {
      this.loading.set(false);
    },
  });
}
}
