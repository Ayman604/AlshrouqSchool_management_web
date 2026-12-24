export interface PrideListItem {
  id: number;
  title: string;
  content?: string | null;
  type: number;
  isPublished: boolean;
  isDeleted: boolean;
  deletedAtUtc: string | null;
  updatedAtUtc: string;
  mediaAttachments: PrideMediaAttachment[];
}

/** Detail returned by GET {apiUrl}/OurPride/{id}. */
export type PrideDetail = PrideListItem;

export interface PrideMediaAttachment {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText?: string | null;
  type: number;
}
