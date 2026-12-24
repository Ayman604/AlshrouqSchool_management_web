import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
@Component({
  selector: 'app-delete-account',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './delete-account.component.html',
  styleUrl: './delete-account.component.css',
})
export class DeleteAccountComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly state = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  readonly loading = signal(false);
  readonly form = this.fb.group({ password: ['', [Validators.required]] });
  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const result = await Swal.fire({
      title: 'حذف الحساب؟',
      text: 'لا يمكن التراجع عن هذا الإجراء.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'حذف الحساب',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#dc3545',
    });
    if (!result.isConfirmed) return;
    this.loading.set(true);
    this.auth.deleteAccount(this.form.getRawValue()).subscribe({
      next: () => {
        this.auth.clearLocalState();
        this.state.clear();
        void this.router.navigateByUrl('/login');
        this.toastr.success('تم حذف الحساب.');
      },
      error: () => this.toastr.error('تعذر حذف الحساب.'),
      complete: () => this.loading.set(false),
    });
  }
}
