import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { adminHttpParams } from './admin-http-params';
import { CreateStudent, StudentsPage } from '../models/student.model';
import { PaginationParams } from '../models/pagination.model';
import { HttpParams } from '@angular/common/http';
import { ClassSection, CreateEnrollment, Enrollment } from '../models/enrollment.model';

@Injectable({ providedIn: 'root' })
export class AdminStudentsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/students`;

  list(query: PaginationParams = {}): Observable<StudentsPage> {
    return this.http.get<StudentsPage>(this.url, { params: adminHttpParams(query) });
  }

  create(student: CreateStudent): Observable<unknown> {
    return this.http.post<unknown>(this.url, student);
  }

  sections(): Observable<ClassSection[]> { return this.http.get<ClassSection[]>(`${environment.apiUrl}/class-sections`, { params: new HttpParams().set('pageIndex', '1').set('pageSize', '20') }); }
  enrollments(studentId: number): Observable<Enrollment[]> { return this.http.get<Enrollment[]>(`${environment.apiUrl}/enrollments`, { params: new HttpParams().set('studentId', String(studentId)) }); }
  enroll(request: CreateEnrollment): Observable<unknown> { return this.http.post<unknown>(`${environment.apiUrl}/enrollments`, request); }
  closeEnrollment(id: number, toDate: string): Observable<unknown> { return this.http.put<unknown>(`${environment.apiUrl}/enrollments/${id}/close`, { toDate }); }
}
