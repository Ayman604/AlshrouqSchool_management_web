/** List item returned by GET {apiUrl}/News (PostDTO). */
export interface NewsListItem {
  id: number;
  title: string;
  content?: string | null;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: NewsMediaAttachment[];
}

/** Detail returned by GET {apiUrl}/News/{id}. */
export type NewsDetail = NewsListItem;

export interface NewsMediaAttachment {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText?: string | null;
  type: number;
}
