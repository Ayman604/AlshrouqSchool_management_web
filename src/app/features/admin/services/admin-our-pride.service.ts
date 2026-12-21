import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CreateUpdateContentRequest,
  OurPrideItem,
} from '../models/content.model';
import {
  ApiPaginatedResponse,
  PaginationParams,
} from '../models/pagination.model';
import { adminHttpParams } from './admin-http-params';

@Injectable({
  providedIn: 'root',
})
export class AdminOurPrideService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/OurPride`;

  list(
    query: PaginationParams = {},
  ): Observable<ApiPaginatedResponse<OurPrideItem>> {
    return this.http.get<ApiPaginatedResponse<OurPrideItem>>(
      `${this.url}/admin`,
      {
        params: adminHttpParams(query, 'pageNumber'),
      },
    );
  }

  getById(id: number): Observable<OurPrideItem> {
    return this.http.get<OurPrideItem>(`${this.url}/${id}`);
  }

  create(
    request: CreateUpdateContentRequest,
  ): Observable<OurPrideItem> {
    return this.http.post<OurPrideItem>(
      this.url,
      request,
    );
  }

  update(
    id: number,
    request: CreateUpdateContentRequest,
  ): Observable<OurPrideItem> {
    return this.http.put<OurPrideItem>(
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