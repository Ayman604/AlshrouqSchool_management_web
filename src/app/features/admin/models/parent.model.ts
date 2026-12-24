export interface CreateParent {
  fullName: string;
  email: string;
  nationalId: string;
  password: string;
}

export interface CreateParentResponse {
  id: string;
}

export interface ParentDto {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  nationalId?: string | null;
}

export interface ParentsPage {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: ParentDto[];
}
