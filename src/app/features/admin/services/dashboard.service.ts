import { Injectable, inject } from '@angular/core';
import {
  forkJoin,
  map,
  Observable,
} from 'rxjs';

import { AdminGalleryService } from './admin-gallery.service';
import { AdminNewsService } from './admin-news.service';
import { AdminOurPrideService } from './admin-our-pride.service';
import {
  AdminActivityItem,
  DashboardStats,
} from '../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly news = inject(AdminNewsService);
  private readonly pride = inject(AdminOurPrideService);
  private readonly gallery = inject(AdminGalleryService);

  loadStats(): Observable<DashboardStats> {
    return forkJoin({
      allNews: this.news.list({ pageSize: 1 }),
      publishedNews: this.news.list({
        pageSize: 1,
        isPublished: true,
      }),
      allPride: this.pride.list({ pageSize: 1 }),
      publishedPride: this.pride.list({
        pageSize: 1,
        isPublished: true,
      }),
      allGallery: this.gallery.list({ pageSize: 1 }),
    }).pipe(
      map((result) => ({
        totalNews: result.allNews.totalCount,
        publishedNews: result.publishedNews.totalCount,
        draftNews:
          result.allNews.totalCount -
          result.publishedNews.totalCount,

        totalPride: result.allPride.totalCount,
        publishedPride: result.publishedPride.totalCount,
        draftPride:
          result.allPride.totalCount -
          result.publishedPride.totalCount,

        totalGallery: result.allGallery.totalCount,

        images: 0,
        videos: 0,
        documents: 0,
      })),
    );
  }

  loadRecentActivity(): Observable<AdminActivityItem[]> {
    return forkJoin({
      news: this.news.list({ pageSize: 10 }),
      pride: this.pride.list({ pageSize: 10 }),
    }).pipe(
      map((result) => {
        const newsItems: AdminActivityItem[] =
          result.news.items.map((item) => ({
            id: item.id,
            title: item.title,
            kind: 'news',
            isPublished: item.isPublished,
            updatedAtUtc: item.updatedAtUtc,
          }));

        const prideItems: AdminActivityItem[] =
          result.pride.items.map((item) => ({
            id: item.id,
            title: item.title,
            kind: 'pride',
            isPublished: item.isPublished,
            updatedAtUtc: item.updatedAtUtc,
          }));

        return [...newsItems, ...prideItems]
          .sort(
            (a, b) =>
              Date.parse(b.updatedAtUtc) -
              Date.parse(a.updatedAtUtc),
          )
          .slice(0, 10);
      }),
    );
  }
}