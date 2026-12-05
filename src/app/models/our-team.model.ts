import { PaginatedResponse } from './paginated-response.model';

export interface OurTeamMedia {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText: string;
  type: number;
}

export interface OurTeamItem {
  id: number;
  title: string;
  content: string;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: OurTeamMedia[];
}

export type OurTeamListResponse = PaginatedResponse<OurTeamItem>;

export interface OurTeamQuery {
  pageIndex: number;
  pageSize: number;
  search?: string;
  sortBy?: 'title' | 'createdAt';
  sortDirection?: 'asc' | 'desc';
}

export interface CreateUpdateOurTeamRequest {
  title: string;
  content: string;
  isPublished: boolean;
  mediaIds: number[];
}