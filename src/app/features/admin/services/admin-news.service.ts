import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CreateUpdateContentRequest,
  NewsItem,
} from '../models/content.model';
import {
  ApiPaginatedResponse,
  PaginationParams,
} from '../models/pagination.model';
import { adminHttpParams } from './admin-http-params';

@Injectable({
  providedIn: 'root',
})
export class AdminNewsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/News`;

  list(
    query: PaginationParams = {},
  ): Observable<ApiPaginatedResponse<NewsItem>> {
    return this.http.get<ApiPaginatedResponse<NewsItem>>(
      `${this.url}/admin`,
      {
        params: adminHttpParams(query, 'pageNumber'),
      },
    );
  }

  getById(id: number): Observable<NewsItem> {
    return this.http.get<NewsItem>(`${this.url}/${id}`);
  }

  create(
    request: CreateUpdateContentRequest,
  ): Observable<NewsItem> {
    return this.http.post<NewsItem>(this.url, request);
  }

  update(
    id: number,
    request: CreateUpdateContentRequest,
  ): Observable<NewsItem> {
    return this.http.put<NewsItem>(
      `${this.url}/${id}`,
      request,
    );
  }

  hide(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.url}/${id}/hide`,
    );
  }

  restore(id: number): Observable<void> {
    return this.http.put<void>(
      `${this.url}/${id}/restore`,
      {},
    );
  }

  permanentDelete(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.url}/${id}/permanent`,
    );
  }
}