import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

/** Backend enum StudentAttendanceStatus: Present = 0, Absent = 1, Late = 2. */
export type AttendanceStatus = 0 | 1 | 2;

export interface AttendanceStudent {
  studentId: number;
  studentNumber: string;
  fullName: string;
  status: AttendanceStatus | null;
}

export interface TeacherSection {
  classSectionId: number;
  name: string;
  academicYearId: number;
  termName: string;
}

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/attendance`;

  listMySections(): Observable<TeacherSection[]> {
    return this.http.get<TeacherSection[]>(`${this.url}/my-sections`);
  }

  listSection(classSectionId: number, date: string): Observable<AttendanceStudent[]> {
    const params = new HttpParams().set('classSectionId', classSectionId).set('date', date);
    return this.http.get<AttendanceStudent[]>(`${this.url}/section`, { params });
  }

  record(studentId: number, date: string, status: AttendanceStatus): Observable<unknown> {
    return this.http.post<unknown>(`${this.url}/record`, { studentId, date, status });
  }
}
