import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { adminHttpParams } from './admin-http-params';
import { CreateStudent, Student, StudentsPage } from '../models/student.model';
import { PaginationParams } from '../models/pagination.model';
import { HttpParams } from '@angular/common/http';
import { ClassSection, CreateEnrollment, Enrollment } from '../models/enrollment.model';
import { DataPage } from '../models/pagination.model';

@Injectable({ providedIn: 'root' })
export class AdminStudentsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/students`;

  list(query: PaginationParams = {}): Observable<StudentsPage> {
    return this.http.get<StudentsPage>(this.url, { params: adminHttpParams(query) });
  }

  create(student: CreateStudent): Observable<Student> {
    return this.http.post<Student>(this.url, student);
  }

  sections(): Observable<ClassSection[]> { return this.http.get<DataPage<ClassSection>>(`${environment.apiUrl}/class-sections`, { params: new HttpParams().set('pageIndex', '1').set('pageSize', '200') }).pipe(map(response => response.data)); }
  enrollments(studentId: number): Observable<Enrollment[]> { return this.http.get<DataPage<Enrollment>>(`${environment.apiUrl}/enrollments`, { params: new HttpParams().set('studentId', String(studentId)).set('pageSize', '200') }).pipe(map(response => response.data)); }
  enroll(request: CreateEnrollment): Observable<unknown> { return this.http.post<unknown>(`${environment.apiUrl}/enrollments`, request); }
  closeEnrollment(id: number, toDate: string): Observable<unknown> { return this.http.put<unknown>(`${environment.apiUrl}/enrollments/${id}/close`, { toDate }); }
}
