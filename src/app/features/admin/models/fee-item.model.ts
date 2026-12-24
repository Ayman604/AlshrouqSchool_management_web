export interface FeeItem {
  id: number;
  name: string;
  amount: number;
  academicYearId: number;
  gradeId: number | null;
  gradeName: string | null;
  stage: number | null;
}

export interface CreateFeeItem {
  name: string;
  amount: number;
  academicYearId: number;
  gradeId?: number | null;
  gradeIds?: number[];
  stage?: number | null;
}

export interface CreateFeeItemsResult {
  count: number;
  items: FeeItem[];
}
