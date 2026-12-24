import { Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../core/auth/auth.service';
import {
  SessionTempService,
  TEMP_KEYS,
  TEMP_TTL,
} from '../../../core/services/session-temp.service';
@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './verify-otp.component.html',
  styleUrl: './verify-otp.component.css',
})
export class VerifyOtpComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly temp = inject(SessionTempService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  readonly loading = signal(false);
  readonly form = this.fb.group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });
  private email = '';
  ngOnInit(): void {
    this.email = this.temp.get(TEMP_KEYS.resetFlowEmail) ?? '';
    if (!this.email) void this.router.navigateByUrl('/forgot-password');
  }
  submit(): void {
    if (this.form.invalid || !this.email) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const otp = this.form.controls.otp.value;
    this.auth.verifyResetOtp({ email: this.email, otp }).subscribe({
      next: () => {
        this.temp.set(TEMP_KEYS.resetFlowOtp, otp, TEMP_TTL.resetFlow);
        void this.router.navigateByUrl('/reset-password');
      },
      error: () => this.toastr.error('رمز التحقق غير صحيح.'),
      complete: () => this.loading.set(false),
    });
  }
}
