import { HttpParams } from '@angular/common/http';
import {
  PaginationParams,
  PAGINATION,
} from '../models/pagination.model';

export interface AdminContentQuery extends PaginationParams {
  search?: string;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export function adminHttpParams(
  query: AdminContentQuery = {},
  pageParam: 'pageIndex' | 'pageNumber' = 'pageIndex',
): HttpParams {
  let params = new HttpParams()
    .set(
      pageParam,
      String(Math.max(1, query.pageIndex ?? 1)),
    )
    .set(
      'pageSize',
      String(
        Math.min(
          PAGINATION.MAX_PAGE_SIZE,
          query.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE,
        ),
      ),
    );

  if (query.search?.trim()) {
    params = params.set(
      'search',
      query.search.trim(),
    );
  }

  if (query.sortBy) {
    params = params.set(
      'sortBy',
      query.sortBy,
    );
  }

  if (query.sortDirection) {
    params = params.set(
      'sortDirection',
      query.sortDirection,
    );
  }

  if (query.sort) {
    params = params.set(
      'sort',
      query.sort,
    );
  }

  if (query.type !== undefined) {
    params = params.set(
      'type',
      String(query.type),
    );
  }

  if (query.isPublished !== undefined) {
    params = params.set(
      'isPublished',
      String(query.isPublished),
    );
  }

  return params;
}