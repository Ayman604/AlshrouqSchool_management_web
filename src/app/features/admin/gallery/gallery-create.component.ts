import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { MediaUploadService } from '../services/media-upload.service';

@Component({
  selector: 'app-gallery-create',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './gallery-create.component.html',
  styleUrl: './gallery-create.component.css',
})
export class GalleryCreateComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly upload = inject(MediaUploadService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);

  readonly loading = signal(false);
  selectedFile: File | null = null;

  readonly form = this.fb.group({
    altText: ['', Validators.required],
  });

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  save(): void {
    if (!this.selectedFile || this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    this.upload.upload(
      this.selectedFile,
      2,
      this.form.controls.altText.value,
    ).subscribe({
      next: (progress) => {
        if (progress.response) {
          this.toastr.success('تم رفع الوسائط بنجاح.');
          void this.router.navigateByUrl('/admin/gallery');
        }
      },
      error: () => {
        this.loading.set(false);
        this.toastr.error('تعذر رفع الوسائط.');
      },
    });
  }
}
