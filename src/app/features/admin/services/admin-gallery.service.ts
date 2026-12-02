import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { GalleryItem } from '../models/content.model';
import {
  ApiPaginatedResponse,
  PaginationParams,
} from '../models/pagination.model';
import { adminHttpParams } from './admin-http-params';

@Injectable({
  providedIn: 'root',
})
export class AdminGalleryService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/Gallery`;

  list(
    query: PaginationParams = {},
  ): Observable<ApiPaginatedResponse<GalleryItem>> {
    return this.http.get<ApiPaginatedResponse<GalleryItem>>(
      `${this.url}/admin`,
      {
        params: adminHttpParams(query),
      },
    );
  }

  getById(id: number): Observable<GalleryItem> {
    return this.http.get<GalleryItem>(
      `${this.url}/${id}`,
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