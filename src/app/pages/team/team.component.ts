import { Component, DestroyRef, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { forkJoin, catchError, finalize, map, of, switchMap, tap } from 'rxjs';

import { OurTeamService } from '../../services/our-team.service';
import { OurTeamItem } from '../../models/our-team.model';
import { ContentSkeletonComponent } from '../../core/components/content-skeleton/content-skeleton.component';
import { environment } from '../../../environments/environment';
import {
  placeholderImageUrl,
  resolveMediaUrl,
} from '../../core/utils/media-url.util';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [RouterLink, ContentSkeletonComponent],
  templateUrl: './team.component.html',
  styleUrl: './team.component.css',
})
export class TeamComponent {
  private readonly api = inject(OurTeamService);
  private readonly destroyRef = inject(DestroyRef);

  readonly items = signal<OurTeamItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly search = signal('');
  readonly activeIndex = signal(0);

  readonly apiBaseUrl = environment.apiUrl;

  // هندسة الأسطوانة
  private readonly angleStep = 34;    // زاوية كل بطاقة بالدرجات
  private readonly radius = 520;      // نصف قطر الدايرة
  private readonly visibleRange = 3;  // كام بطاقة تبان على كل جنب

  // الفلترة بتحصل هنا على القائمة الكاملة اللي جاية من السيرفر
  readonly filtered = computed(() => {
    const term = this.norm(this.search());
    if (!term) return this.items();
    return this.items().filter(
      (item) =>
        this.norm(this.fileName(item.mediaAttachments?.[0]?.fileName ?? '')).includes(term) ||
        this.norm(item.title).includes(term),
    );
  });
  private readonly seo = inject(SeoService);
  ngOnInit(): void {
  this.seo.set(
    'الهيئة التعليمية',
    'تعرّف على الكوادر التعليمية والإدارية في مدارس الشروق النموذجية بنجران.',
    '/team'
  );
}

  constructor() {
    this.loadPage();
  }

  private loadPage(): void {
    this.api
      .getPage({
        pageIndex: 1,
        pageSize: 100,
        search: '',
        sortBy: 'createdAt',
        sortDirection: 'asc',
      })
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap((firstPage) => {
          const remainingPages = Array.from(
            { length: Math.max(0, firstPage.totalPages - 1) },
            (_, index) =>
              this.api.getPage({
                pageIndex: index + 2,
                pageSize: 100,
                search: '',
                sortBy: 'createdAt',
                sortDirection: 'asc',
              }),
          );
          return remainingPages.length
            ? forkJoin([of(firstPage), ...remainingPages])
            : of([firstPage]);
        }),
        map((pages) => pages.flatMap((page) => page.items)),
        catchError(() => {
          this.error.set('تعذر تحميل بيانات المعلمين.');
          return of([] as OurTeamItem[]);
        }),
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((items) => {
        this.items.set(items);
        this.activeIndex.set(0);
      });
  }

  teacherName(item: OurTeamItem): string {
    return item.mediaAttachments?.[0]?.fileName || 'معلم';
  }

  teacherImage(item: OurTeamItem): string {
    return this.mediaUrl(item.mediaAttachments?.[0]?.filePath);
  }

  mediaUrl(path: string | null | undefined): string {
    return resolveMediaUrl(path, this.apiBaseUrl);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = placeholderImageUrl();
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  clearSearch(): void {
    this.search.set('');
    this.activeIndex.set(0);
  }

  // ===== الأسطوانة =====

  cardTransform(index: number): string {
    const offset = this.offsetFor(index);
    if (Math.abs(offset) > this.visibleRange) {
      return 'translate3d(0px, 0px, -900px) rotateY(0deg)';
    }
    const angle = offset * this.angleStep;
    const rad = (angle * Math.PI) / 180;
    const x = Math.sin(rad) * this.radius;
    const z = Math.cos(rad) * this.radius - this.radius;
    return `translate3d(${x.toFixed(1)}px, 0px, ${z.toFixed(1)}px) rotateY(${angle}deg)`;
  }

  cardOpacity(index: number): number {
    const abs = Math.abs(this.offsetFor(index));
    return abs > this.visibleRange ? 0 : Math.max(0.3, 1 - abs * 0.22);
  }

  cardZ(index: number): number {
    return 100 - Math.abs(this.offsetFor(index));
  }

  isActive(index: number): boolean {
    return this.offsetFor(index) === 0;
  }

  private offsetFor(index: number): number {
    const n = this.filtered().length;
    if (!n) return 0;
    let d = index - this.activeIndex();
    const half = n / 2;
    if (d > half) d -= n;
    if (d < -half) d += n;
    return d;
  }

  next(): void {
    this.goTo(this.activeIndex() + 1);
  }

  prev(): void {
    this.goTo(this.activeIndex() - 1);
  }

  goTo(index: number): void {
    const n = this.filtered().length;
    if (!n) return;
    this.activeIndex.set(((index % n) + n) % n);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.next();
    } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.prev();
    }
  }

  // سحب بالماوس واللمس
  private dragX = 0;

  onDragStart(event: PointerEvent): void {
    this.dragX = event.clientX;
  }

  onDragEnd(event: PointerEvent): void {
    const dx = event.clientX - this.dragX;
    if (Math.abs(dx) < 40) return;
    if (dx > 0) this.prev();
    else this.next();
  }

  private fileName(path: string): string {
    const base = (path ?? '').split('/').pop() ?? '';
    return base.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
  }

  private norm(s: string): string {
    return (s ?? '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }
}
