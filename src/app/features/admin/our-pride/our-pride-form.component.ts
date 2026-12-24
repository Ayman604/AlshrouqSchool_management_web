import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { filter, map } from 'rxjs';
import { AdminOurPrideService } from '../services/admin-our-pride.service';
import { MediaUploadService } from '../services/media-upload.service';

@Component({
  selector: 'app-pride-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './our-pride-form.component.html',
  styleUrl: './our-pride-form.component.css',
})
export class OurPrideFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pride = inject(AdminOurPrideService);
  private readonly media = inject(MediaUploadService);
  private readonly toastr = inject(ToastrService);

  readonly loading = signal(false);
  readonly editingId = Number(this.route.snapshot.paramMap.get('id')) || null;
  selectedFile: File | null = null;
  mediaId: number | null = null;

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
    isPublished: [false],
    altText: [''],
  });

  constructor() {
    if (this.editingId) {
      this.pride.getById(this.editingId).subscribe({
        next: (item) => {
          this.form.patchValue({
            title: item.title,
            content: item.content,
            isPublished: item.isPublished,
            altText: item.mediaAttachments[0]?.altText ?? '',
          });
          this.mediaId = item.mediaAttachments[0]?.mediaId ?? null;
        },
        error: () => this.toastr.error('تعذر تحميل الإنجاز.'),
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  save(): void {
    if (this.form.invalid || this.loading()) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const finish = (mediaIds: number[]) => {
      const request = {
        title: this.form.controls.title.value,
        content: this.form.controls.content.value,
        isPublished: this.form.controls.isPublished.value,
        mediaIds,
      };

      const operation = this.editingId
        ? this.pride.update(this.editingId, request)
        : this.pride.create(request);

      operation.subscribe({
        next: () => {
          this.toastr.success('تم حفظ الإنجاز بنجاح.');
          void this.router.navigateByUrl('/admin/our-pride');
        },
        error: () => {
          this.loading.set(false);
          this.toastr.error('تعذر حفظ الإنجاز.');
        },
      });
    };

    if (!this.selectedFile) {
      finish(this.mediaId ? [this.mediaId] : []);
      return;
    }

    this.media
      .upload(this.selectedFile, 5, this.form.controls.altText.value)
      .pipe(
        filter((progress) => !!progress.response),
        map((progress) => progress.response!.id),
      )
      .subscribe({
        next: (id) => finish([id]),
        error: () => {
          this.loading.set(false);
          this.toastr.error('تعذر رفع صورة الإنجاز.');
        },
      });
  }
}
