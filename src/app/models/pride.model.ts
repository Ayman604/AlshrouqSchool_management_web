export interface PrideListItem {
  id: number;
  title: string;
  content?: string | null;
  type: number;
  isPublished: boolean;
  createdAtUtc: string;
  mediaAttachments: PrideMediaAttachment[];
}

/** Detail returned by GET {apiUrl}/OurPride/{id}. */
export interface PrideDetail extends PrideListItem {
updatedAtUtc: any;
}
/** Home view model mapped from GET {apiUrl}/OurPride. */
export interface PrideMediaAttachment {
  mediaId: number;
  fileName: string;
  filePath: string;
  altText?: string | null;
  type: number;
}
