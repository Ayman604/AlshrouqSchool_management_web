import { Component, DestroyRef, DOCUMENT, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize, switchMap } from 'rxjs';
import { NewsService } from '../../services/news.service';
import { NewsDetail } from '../../models/news.model';
import { ContentSkeletonComponent } from '../../core/components/content-skeleton/content-skeleton.component';
import { environment } from '../../../environments/environment';
import { placeholderImageUrl, resolveMediaUrl } from '../../core/utils/media-url.util';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-news-detail',
  imports: [DatePipe, RouterLink, ContentSkeletonComponent],
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.css',
})
export class NewsDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly newsService = inject(NewsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly seo = inject(SeoService);
  private readonly doc = inject(DOCUMENT);

  readonly item = signal<NewsDetail | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly apiBaseUrl = environment.apiUrl;

  constructor() {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          this.loading.set(true);
          this.error.set(null);
          this.item.set(null);
          return this.newsService.getById(id).pipe(finalize(() => this.loading.set(false)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (detail) => {
          this.item.set(detail);
          const cleaned = this.cleanContent(detail.content, detail.title);
          const description = cleaned.slice(0, 160) || `تفاصيل الخبر: ${detail.title}`;
          const image = this.mediaUrl(
            detail.mediaAttachments[0].filePath ?? detail.mediaAttachments?.[0]?.filePath,
          );
          const id = this.route.snapshot.paramMap.get('id') ?? '';

          this.seo.set(detail.title, description, `/news/${id}`, image);
          this.setArticleSchema({
            title: detail.title,
            date: detail.updatedAtUtc ?? new Date().toISOString(),
            image,
          });
        },
        error: () => this.error.set('تعذّر تحميل تفاصيل الخبر.'),
      });
  }
  private setArticleSchema(n: { title: string; date: string; image: string }): void {
    this.doc.getElementById('article-ld')?.remove();
    const s = this.doc.createElement('script');
    s.id = 'article-ld';
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: n.title,
      datePublished: n.date,
      image: [n.image],
    }).replace(/</g, '\\u003c');
    this.doc.head.appendChild(s);
  }

  ngOnDestroy(): void {
    this.doc.getElementById('article-ld')?.remove();
  }

  mediaUrl(path: string | null | undefined): string {
    return resolveMediaUrl(path, this.apiBaseUrl);
  }

  cleanContent(content: string | null | undefined, title: string): string {
    if (!content) {
      return '';
    }

    let cleaned = content.trim();

    cleaned = cleaned.replace(/^العنوان:\s*/i, '');

    if (cleaned.startsWith(title)) {
      cleaned = cleaned.slice(title.length).trim();
    }

    cleaned = cleaned.replace(/^محتوى الخبر:\s*/i, '');

    return cleaned.trim();
  }
  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = placeholderImageUrl();
  }
}
