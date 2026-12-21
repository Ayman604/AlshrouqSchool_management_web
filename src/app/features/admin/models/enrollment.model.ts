export interface ClassSection {
  id: number;
  name: string;
  academicYearId: number;
  gradeId: number;
  gradeName: string;
  stage: number;
  academicYear: AcademicYear;
}

export interface AcademicYear {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  terms: Term[];
}

export interface Term {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  academicYearId: number;
}

export interface Enrollment {
  id: number;
  studentId: number;
  studentFullName: string;
  classSectionId: number;
  classSectionName: string;
  fromDate: string;
  toDate: string | null;
}

export interface CreateEnrollment {
  studentId: number;
  classSectionId: number;
  fromDate: string;
}
