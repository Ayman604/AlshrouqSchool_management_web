import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Subject, catchError, finalize, of, switchMap, tap } from 'rxjs';

import { OurTeamService } from '../../services/our-team.service';
import { OurTeamItem } from '../../models/our-team.model';
import { PaginationComponent } from '../../core/components/pagination/pagination.component';
import { ContentSkeletonComponent } from '../../core/components/content-skeleton/content-skeleton.component';
import { environment } from '../../../environments/environment';
import {
  placeholderImageUrl,
  resolveMediaUrl,
} from '../../core/utils/media-url.util';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [RouterLink, PaginationComponent, ContentSkeletonComponent],
  templateUrl: './team.component.html',
  styleUrl: './team.component.css',
})
export class TeamComponent {
  private readonly api = inject(OurTeamService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly refresh = new Subject<void>();

  readonly items = signal<OurTeamItem[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly pageNumber = signal(1);
  readonly pageSize = signal(9);
  readonly totalPages = signal(0);
  readonly totalCount = signal(0);

  readonly search = signal('');
  readonly sortBy = signal<'title' | 'createdAt'>('title');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');

  readonly apiBaseUrl = environment.apiUrl;

  constructor() {
    this.refresh
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.error.set(null);
        }),
        switchMap(() =>
          this.api
            .getPage({
              pageIndex: this.pageNumber(),
              pageSize: this.pageSize(),
              search: this.search(),
              sortBy: this.sortBy(),
              sortDirection: this.sortDirection(),
            })
            .pipe(
              catchError(() => {
                this.error.set('تعذر تحميل بيانات المعلمين.');
                return of({
                  items: [],
                  pageIndex: this.pageNumber(),
                  pageSize: this.pageSize(),
                  totalCount: 0,
                  totalPages: 0,
                });
              }),
              finalize(() => this.loading.set(false)),
            ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.items.set(response.items);
        this.pageNumber.set(response.pageIndex);
        this.pageSize.set(response.pageSize);
        this.totalPages.set(response.totalPages);
        this.totalCount.set(response.totalCount);
      });

    this.loadPage();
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
    this.pageNumber.set(1);
    this.loadPage();
  }

  onSortChange(event: Event): void {
    this.sortBy.set(
      (event.target as HTMLSelectElement).value as 'title' | 'createdAt',
    );
    this.pageNumber.set(1);
    this.loadPage();
  }

  onSortDirectionChange(event: Event): void {
    this.sortDirection.set(
      (event.target as HTMLSelectElement).value as 'asc' | 'desc',
    );
    this.pageNumber.set(1);
    this.loadPage();
  }

  onPageChange(page: number): void {
    this.pageNumber.set(page);
    this.loadPage();
  }

  onPageSizeChange(size: number): void {
    this.pageSize.set(size);
    this.pageNumber.set(1);
    this.loadPage();
  }

  private loadPage(): void {
    this.refresh.next();
  }
}