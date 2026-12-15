export interface Student {
  id: number;
  studentNumber: string;
  fullName: string;
  gregorianBirthDate: string;
  hijriBirthYear: number;
  hijriBirthMonth: number;
  hijriBirthDay: number;
  birthDateInputSystem: string;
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
