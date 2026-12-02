import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  StudentAchievementDetail,
  StudentAchievementListItem
} from '../models/achievement.model';
import { PaginatedResponse, PaginationParams } from '../models/paginated-response.model';
import { environment } from '../../environments/environment';
import { toHttpParams } from '../core/utils/http-params.util';

export interface AchievementQuery extends PaginationParams {
  category?: string;
  academicYear?: string;
}

/**
 * Backend contract:
 * - GET {apiUrl}/OurPride?pageIndex=&pageSize=
 * - GET {apiUrl}/OurPride/{id}
 */
@Injectable({ providedIn: 'root' })
export class AchievementService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/OurPride`;

  getPage(
    query: AchievementQuery
  ): Observable<PaginatedResponse<StudentAchievementListItem>> {
    return this.http
      .get<PaginatedResponse<OurPrideResponse>>(this.baseUrl, {
        params: toHttpParams({
          pageIndex: query.pageIndex,
          pageSize: query.pageSize,
          category: query.category,
          academicYear: query.academicYear,
        }),
      })
      .pipe(
        map((response) => ({
          ...response,
          items: response.items.map(toAchievementItem),
        })),
      );
  }

  getById(id: number): Observable<StudentAchievementDetail> {
    return this.http
      .get<OurPrideResponse>(`${this.baseUrl}/${id}`)
      .pipe(map(toAchievementItem));
  }
}

interface OurPrideResponse {
  id: number;
  title: string;
  content: string;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: Array<{
    mediaId: number;
    fileName: string;
    filePath: string;
    altText: string;
    type: number;
  }>;
}

function toAchievementItem(
  item: OurPrideResponse,
): StudentAchievementDetail {
  const media = item.mediaAttachments[0];

  return {
    id: item.id,
    title: item.title,
    summary: item.content,
    description: item.content,
    academicYear: '',
    studentName: '',
    category: null,
    imageUrl: media?.filePath ?? null,
  };
}
