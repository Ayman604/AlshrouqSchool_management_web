export interface DashboardStats { totalNews: number; publishedNews: number; draftNews: number; totalPride: number; publishedPride: number; draftPride: number; totalGallery: number; images: number; videos: number; documents: number; }
export interface AdminActivityItem { id: number; title: string; kind: 'news' | 'pride'; isPublished: boolean; updatedAtUtc: string; }
