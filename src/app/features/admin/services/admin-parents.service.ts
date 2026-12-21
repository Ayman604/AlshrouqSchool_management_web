import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { adminHttpParams } from './admin-http-params';
import { CreateParent, CreateParentResponse, ParentsPage } from '../models/parent.model';
import { PaginationParams } from '../models/pagination.model';

@Injectable({ providedIn: 'root' })
export class AdminParentsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/parents`;

  list(query: PaginationParams & { search?: string } = {}): Observable<ParentsPage> {
    return this.http.get<ParentsPage>(this.url, { params: adminHttpParams(query) });
  }

  create(parent: CreateParent): Observable<CreateParentResponse> {
    return this.http.post<CreateParentResponse>(this.url, parent);
  }
}
