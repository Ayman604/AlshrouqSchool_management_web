export interface ClassSection { id: number; name: string; academicYearId: number | null; }
export interface Enrollment { id: number; studentId: number; classSectionId: number; classSection?: ClassSection; fromDate: string; toDate?: string | null; }
export interface CreateEnrollment { studentId: number; classSectionId: number; fromDate: string; }
