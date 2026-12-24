import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminPaymentsService } from '../services/admin-payments.service';
import { AdminStudentsService } from '../services/admin-students.service';
import { Invoice, PaymentMethod } from '../models/payment.model';
import { Student } from '../models/student.model';
import { ClassSection, Term } from '../models/enrollment.model';

@Component({ selector: 'app-admin-payments', standalone: true, imports: [FormsModule], templateUrl: './payments.component.html', styleUrl: './payments.component.css' })
export class PaymentsComponent {
  private readonly api = inject(AdminPaymentsService); private readonly studentsApi = inject(AdminStudentsService);
  readonly invoices = signal<Invoice[]>([]); readonly students = signal<Student[]>([]); readonly sections = signal<ClassSection[]>([]);
  readonly loading = signal(false); readonly error = signal(''); readonly paymentInvoice = signal<Invoice | null>(null); readonly saving = signal(false); readonly paymentError = signal('');
  termId: number | null = null; gradeId: number | null = null; status: number | null = null; amount = 0; method: PaymentMethod = 0; receiptNumber = '';
  ngOnInit(): void { this.studentsApi.list({ pageIndex: 1, pageSize: 200 }).subscribe(r => this.students.set(r.data)); this.studentsApi.sections().subscribe(r => this.sections.set(r)); this.load(); }
  get terms(): Term[] { return this.sections().flatMap(s => s.academicYear?.terms ?? []).filter((t, i, a) => a.findIndex(x => x.id === t.id) === i); }
  get grades(): { id: number; name: string }[] { return this.sections().map(s => ({ id: s.gradeId, name: s.gradeName })).filter((g, i, a) => a.findIndex(x => x.id === g.id) === i); }
  load(): void { this.loading.set(true); this.error.set(''); this.api.list(this.termId ?? undefined, this.status ?? undefined).subscribe({ next: x => { this.invoices.set(x); this.loading.set(false); }, error: () => { this.error.set('تعذر تحميل الفواتير.'); this.loading.set(false); } }); }
  visible(): Invoice[] { if (this.gradeId == null) return this.invoices(); return this.invoices().filter(i => this.sections().some(s => s.gradeId === this.gradeId)); }
  studentName(id: number): string { return this.students().find(s => s.id === id)?.fullName ?? `الطالب #${id}`; }
  termName(id: number): string { return this.terms.find(t => t.id === id)?.name ?? `الترم #${id}`; }
  statusName(s: number): string { return ['غير مدفوعة', 'مدفوعة جزئيًا', 'مدفوعة', 'ملغاة'][s] ?? 'غير معروف'; }
  openPayment(i: Invoice): void { this.paymentInvoice.set(i); this.amount = i.remainingAmount; this.method = 0; this.receiptNumber = ''; this.paymentError.set(''); }
  savePayment(): void { const invoice = this.paymentInvoice(); if (!invoice || this.amount <= 0) return; this.saving.set(true); this.api.addPayment(invoice.id, { amount: this.amount, method: this.method, receiptNumber: this.receiptNumber || null }).subscribe({ next: () => { this.saving.set(false); this.paymentInvoice.set(null); this.load(); }, error: (e: HttpErrorResponse) => { this.saving.set(false); this.paymentError.set(e.error?.message ?? 'تعذر تسجيل الدفعة.'); } }); }
}
