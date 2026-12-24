import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CreateFeeItem, CreateFeeItemsResult, FeeItem } from '../models/fee-item.model';

@Injectable({ providedIn: 'root' })
export class AdminFeeItemsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/fee-items`;

  list(academicYearId?: number, gradeId?: number): Observable<FeeItem[]> {
    let params = new HttpParams();
    if (academicYearId != null) params = params.set('academicYearId', academicYearId);
    if (gradeId != null) params = params.set('gradeId', gradeId);
    return this.http.get<FeeItem[]>(this.url, { params });
  }

  create(feeItem: CreateFeeItem): Observable<CreateFeeItemsResult> {
    return this.http.post<CreateFeeItemsResult>(this.url, feeItem);
  }
}
