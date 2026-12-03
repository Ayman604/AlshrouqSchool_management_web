import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NewsDetail, NewsListItem } from '../models/news.model';
import { PaginatedResponse, PaginationParams } from '../models/paginated-response.model';
import { environment } from '../../environments/environment';
import { toHttpParams } from '../core/utils/http-params.util';

export type NewsSortField = 'createdAt' | 'title';
export type SortDirection = 'asc' | 'desc';

export interface NewsQuery extends PaginationParams {
  sortBy?: NewsSortField;
  sortDirection?: SortDirection;
}

@Injectable({ providedIn: 'root' })
export class NewsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/news`;

  getPage(query: NewsQuery): Observable<PaginatedResponse<NewsListItem>> {
    return this.http.get<PaginatedResponse<NewsListItem>>(this.baseUrl, {
      params: toHttpParams({
        pageNumber: query.pageIndex,
        pageSize: query.pageSize,
        sortBy: query.sortBy,
        sortDirection: query.sortDirection
      })
    });
  }

  getById(id: number): Observable<NewsDetail> {
    return this.http.get<NewsDetail>(`${this.baseUrl}/${id}`);
  }
}
