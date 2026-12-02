export type MediaType = number;

export interface PostMediaResponse {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText: string;
  type: number;
}

export interface PostResponse {
  id: number;
  title: string;
  content: string;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: PostMediaResponse[];
}

export type NewsItem = PostResponse;
export type OurPrideItem = PostResponse;

export interface CreateUpdateContentRequest {
  title: string;
  content: string;
  isPublished: boolean;
  mediaIds: number[];
}

export interface GalleryItem {
  id: number;
  fileName: string;
  filePath: string;
  imageKitFileId: string;
  altText: string;
  type: number;
  isDeleted: boolean;
  deletedAtUtc: string | null;
}