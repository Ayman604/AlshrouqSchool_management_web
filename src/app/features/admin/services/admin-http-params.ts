import { HttpParams } from '@angular/common/http';
import { PaginationParams, PAGINATION } from '../models/pagination.model';
export function adminHttpParams(query: PaginationParams): HttpParams {
  let params = new HttpParams().set('pageIndex', String(Math.max(1, query.pageIndex ?? 1))).set('pageSize', String(Math.min(PAGINATION.MAX_PAGE_SIZE, query.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE)));
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== '' && key !== 'pageIndex' && key !== 'pageSize') params = params.set(key, String(value));
  return params;
}
