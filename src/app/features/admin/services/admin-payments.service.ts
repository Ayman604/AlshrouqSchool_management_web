import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AddPayment,
  GenerateInvoicesRequest,
  Invoice,
  InvoiceGenerationResult,
  InvoiceReceipt,
  StudentBalance,
} from '../models/payment.model';

@Injectable({ providedIn: 'root' })
export class AdminPaymentsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/student-invoices`;

  list(termId?: number, status?: number, studentId?: number): Observable<Invoice[]> {
    let params = new HttpParams();
    if (termId != null) params = params.set('termId', termId);
    if (status != null) params = params.set('status', status);
    if (studentId != null) params = params.set('studentId', studentId);
    return this.http.get<Invoice[]>(this.url, { params });
  }

  addPayment(invoiceId: number, payment: AddPayment): Observable<Invoice> {
    return this.http.post<Invoice>(`${this.url}/${invoiceId}/payments`, payment);
  }

  balance(studentId: number): Observable<StudentBalance> {
    return this.http.get<StudentBalance>(`${environment.apiUrl}/students/${studentId}/balance`);
  }

  generate(body: GenerateInvoicesRequest): Observable<InvoiceGenerationResult> {
    return this.http.post<InvoiceGenerationResult>(`${this.url}/generate`, body);
  }

  receipt(paymentId: number): Observable<InvoiceReceipt> {
    return this.http.get<InvoiceReceipt>(`${environment.apiUrl}/invoice-payments/${paymentId}/receipt`);
  }
}
