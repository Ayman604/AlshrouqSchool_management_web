export interface Student {
  id: number;
  studentNumber: string;
  fullName: string;
  gregorianBirthDate: string;
  hijriBirthYear: number;
  hijriBirthMonth: number;
  hijriBirthDay: number;
  /** Backend enum BirthDateInputSystem: Gregorian = 0, Hijri = 1, Both = 2. */
  birthDateInputSystem: number;
  parentUserId: string;
  parentUser: unknown;
}

export interface StudentsPage {
  pageIndex: number;
  pageSize: number;
  count: number;
  data: Student[];
}

export interface CreateStudent {
  studentNumber: string;
  fullName: string;
  gregorianBirthDate: string;
  hijriBirthYear: number;
  hijriBirthMonth: number;
  hijriBirthDay: number;
  birthDateInputSystem: number;
  parentUserId: string;
}
