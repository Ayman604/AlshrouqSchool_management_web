import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CreateUpdateOurTeamRequest,
  OurTeamItem,
} from '../../../models/our-team.model';

import {
  ApiPaginatedResponse,
  PaginationParams,
} from '../models/pagination.model';
import { AdminContentQuery, adminHttpParams } from './admin-http-params';

@Injectable({
  providedIn: 'root',
})
export class AdminOurTeamService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/OurTeam`;

  list(
    query: AdminContentQuery = {},  /*AdminContentQuery*/
  ): Observable<ApiPaginatedResponse<OurTeamItem>> {
    return this.http.get<ApiPaginatedResponse<OurTeamItem>>(
      `${this.url}/admin`,
      {
        params: adminHttpParams(query, 'pageNumber'),
      },
    );
  }

  getById(id: number): Observable<OurTeamItem> {
    return this.http.get<OurTeamItem>(`${this.url}/${id}`);
  }

  create(
    request: CreateUpdateOurTeamRequest,
  ): Observable<OurTeamItem> {
    return this.http.post<OurTeamItem>(this.url, request);
  }

  update(
    id: number,
    request: CreateUpdateOurTeamRequest,
  ): Observable<OurTeamItem> {
    return this.http.put<OurTeamItem>(
      `${this.url}/${id}`,
      request,
    );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  hide(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/hide`);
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