/** Home view model mapped from GET {apiUrl}/OurPride. */
export interface StudentAchievementListItem {
  id: number;
  studentName: string;
  title: string;
  summary: string;
  academicYear: string;
  category?: string | null;
  imageUrl?: string | null;
}

/** Detail view model mapped from GET {apiUrl}/OurPride/{id}. */
export interface StudentAchievementDetail extends StudentAchievementListItem {
  description: string;
}
