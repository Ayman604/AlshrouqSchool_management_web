import { MediaType } from './content.model';

export interface ApiPaginatedResponse<T> {
  items: T[];
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}
export interface DataPage<T> { pageIndex: number; pageSize: number; count: number; data: T[]; }

export interface PaginationParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  isPublished?: boolean;
  type?: MediaType;
}

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 30,
} as const;
