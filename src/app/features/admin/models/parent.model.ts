export interface CreateParent { fullName: string; email: string; nationalId: string; password: string; }
export interface ParentDto { id?: string | number; fullName?: string; nationalId?: string; }
export interface ParentsPage { pageIndex: number; pageSize: number; count: number; data: ParentDto[]; }
