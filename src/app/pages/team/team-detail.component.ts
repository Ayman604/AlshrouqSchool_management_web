import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { OurTeamService } from '../../services/our-team.service';
import { OurTeamItem } from '../../models/our-team.model';
import { ContentSkeletonComponent } from '../../core/components/content-skeleton/content-skeleton.component';
import { environment } from '../../../environments/environment';
import { placeholderImageUrl, resolveMediaUrl } from '../../core/utils/media-url.util';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [RouterLink, ContentSkeletonComponent],
  templateUrl: './team-detail.component.html',
  styleUrl: './team-detail.component.css',
})
export class TeamDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(OurTeamService);
  private readonly seo = inject(SeoService);
  private readonly doc = inject(DOCUMENT);

  readonly item = signal<OurTeamItem | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly apiBaseUrl = environment.apiUrl;

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id) {
      this.loading.set(false);
      this.error.set('المعلم غير موجود.');
      return;
    }

    this.api.getById(id).subscribe({
      next: (item) => {
        this.item.set(item);
        this.loading.set(false);
        const name = item.mediaAttachments?.[0]?.fileName || item.title || 'معلم';
        const id = this.route.snapshot.paramMap.get('id') ?? '';

        this.seo.set(
          name,
          `تعريف بالمعلم ${name} في مدارس الشروق النموذجية بنجران.`,
          `/team/${id}`,
          this.teacherImage(),
        );
      },
      error: () => {
        this.error.set('تعذر تحميل بيانات المعلم.');
        this.loading.set(false);
      },
    });
  }

  teacherName(): string {
    return this.item()?.mediaAttachments?.[0]?.fileName || 'معلم';
  }

  teacherImage(): string {
    return resolveMediaUrl(this.item()?.mediaAttachments?.[0]?.filePath, this.apiBaseUrl);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = placeholderImageUrl();
  }
}
