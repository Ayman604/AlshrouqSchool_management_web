import { Component, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { filter, map } from 'rxjs';

import { AdminOurTeamService } from '../services/admin-our-team.service';
import { MediaUploadService } from '../services/media-upload.service';

@Component({
  selector: 'app-our-team-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './our-team-form.component.html',
  styleUrl: './our-team-form.component.css',
})
export class OurTeamFormComponent {
  private static readonly OUR_TEAM_MEDIA_CATEGORY = 3;

  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(AdminOurTeamService);
  private readonly media = inject(MediaUploadService);
  private readonly toastr = inject(ToastrService);

  readonly loading = signal(false);
  readonly editingId =
    Number(this.route.snapshot.paramMap.get('id')) || null;

  selectedFile: File | null = null;
  mediaId: number | null = null;

  readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
    isPublished: [true],
    altText: [''],
  });

  constructor() {
    if (!this.editingId) {
      return;
    }

    this.api.getById(this.editingId).subscribe({
      next: (item) => {
        this.form.patchValue({
          title: item.title,
          content: item.content,
          isPublished: item.isPublished,
          altText: item.mediaAttachments?.[0]?.altText ?? '',
        });

        this.mediaId =
          item.mediaAttachments?.[0]?.mediaId ?? null;
      },
      error: () => {
        this.toastr.error('تعذر تحميل بيانات المعلم.');
      },
    });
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
        ? this.api.update(this.editingId, request)
        : this.api.create(request);

      operation.subscribe({
        next: () => {
          this.toastr.success('تم حفظ بيانات المعلم.');
          void this.router.navigateByUrl('/admin/our-team');
        },
        error: () => {
          this.loading.set(false);
          this.toastr.error('تعذر حفظ بيانات المعلم.');
        },
      });
    };

    if (!this.selectedFile) {
      finish(this.mediaId ? [this.mediaId] : []);
      return;
    }

    
    this.media
      .upload(
        this.selectedFile,
        OurTeamFormComponent.OUR_TEAM_MEDIA_CATEGORY,
        this.form.controls.altText.value,
      )
      .pipe(
        filter((progress) => !!progress.response),
        map((progress) => progress.response!.id),
      )
      .subscribe({
        next: (id) => finish([id]),
        error: () => {
          this.loading.set(false);
          this.toastr.error('تعذر رفع صورة المعلم.');
        },
      });
  }
}
