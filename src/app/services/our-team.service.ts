import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  OurTeamItem,
  OurTeamListResponse,
  OurTeamQuery,
} from '../models/our-team.model';

@Injectable({
  providedIn: 'root',
})
export class OurTeamService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/OurTeam`;

  getPage(query: OurTeamQuery): Observable<OurTeamListResponse> {
    let params = new HttpParams()
      .set('pageNumber', query.pageIndex)
      .set('pageSize', query.pageSize);

    if (query.search?.trim()) {
      params = params.set('search', query.search.trim());
    }

    if (query.sortBy) {
      params = params.set('sortBy', query.sortBy);
    }

    if (query.sortDirection) {
      params = params.set('sortDirection', query.sortDirection);
    }

    return this.http.get<OurTeamListResponse>(this.url, { params });
  }

  getById(id: number): Observable<OurTeamItem> {
    return this.http.get<OurTeamItem>(`${this.url}/${id}`);
  }
}