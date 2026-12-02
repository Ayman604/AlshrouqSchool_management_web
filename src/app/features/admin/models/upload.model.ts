export interface MediaUploadResponse {
  id: number;
  fileId: string;
  fileName: string;
  url: string;
  type: number;
  size: number;
}

export interface UploadProgress {
  percent: number;
  response?: MediaUploadResponse;
}