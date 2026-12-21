import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { AdminStudentsService } from '../services/admin-students.service';
import { AdminParentsService } from '../services/admin-parents.service';
import { CreateStudent, Student } from '../models/student.model';
import { ParentDto } from '../models/parent.model';
import { ClassSection, Enrollment } from '../models/enrollment.model';
import { AdminPaymentsService } from '../services/admin-payments.service';
import { StudentBalance } from '../models/payment.model';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './students.component.html',
  styleUrl: './students.component.css',
})
export class StudentsComponent {
  private readonly api = inject(AdminStudentsService);
  readonly items = signal<Student[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly pageIndex = signal(1);
  readonly pageSize = 10;
  readonly totalCount = signal(0);
  search = '';
  readonly showForm = signal(false);
  readonly saving = signal(false);
  readonly parents = signal<ParentDto[]>([]);
  readonly fieldErrors = signal<Record<string, string>>({});
  private readonly fb = inject(FormBuilder);
  private readonly parentsApi = inject(AdminParentsService);
  private readonly paymentsApi = inject(AdminPaymentsService);
  readonly form = this.fb.nonNullable.group({
    studentNumber: ['', Validators.required], fullName: ['', Validators.required], gregorianBirthDate: ['', Validators.required],
    hijriBirthYear: [0, Validators.required], hijriBirthMonth: [0, Validators.required], hijriBirthDay: [0, Validators.required],
    birthDateInputSystem: [0, Validators.required], parentUserId: ['', Validators.required],
  });
  readonly sections = signal<ClassSection[]>([]);
  readonly selectedGradeId = signal<number | null>(null);
  readonly sectionsByGrade = computed(() => {
    const groups = new Map<number, { gradeName: string; sections: ClassSection[] }>();
    const selectedGradeId = this.selectedGradeId();
    for (const section of this.sections()) {
      if (selectedGradeId !== null && section.gradeId !== selectedGradeId) continue;
      const group = groups.get(section.gradeId) ?? { gradeName: section.gradeName, sections: [] };
      group.sections.push(section);
      groups.set(section.gradeId, group);
    }
    return [...groups.values()];
  });
  readonly gradeOptions = computed(() => {
    const names = new Map(this.sections().map(section => [section.gradeId, section.gradeName]));
    return Array.from({ length: 15 }, (_, index) => ({ id: index + 1, name: names.get(index + 1) ?? `الصف ${index + 1}` }));
  });
  readonly enrollmentsByStudent = signal<Record<number, Enrollment[]>>({});
  readonly openStudentId = signal<number | null>(null);
  readonly enrollmentStudentId = signal<number | null>(null);
  readonly selectedSection: Record<number, number | null> = {};
  readonly fromDates: Record<number, string> = {};
  readonly closeDates: Record<number, string> = {};
  readonly enrollmentErrors = signal<Record<number, string>>({});
  readonly balances = signal<Record<number, StudentBalance>>({});
  readonly balanceErrors = signal<Record<number, string>>({});

  ngOnInit(): void { this.load(); }

  load(pageIndex = this.pageIndex()): void {
    this.loading.set(true); this.error.set(''); this.pageIndex.set(pageIndex);
    this.api.list({ search: this.search, pageIndex, pageSize: this.pageSize }).subscribe({
      next: (result) => { this.items.set(result.data); this.totalCount.set(result.count); result.data.forEach(student => this.loadBalance(student.id)); this.loading.set(false); },
      error: () => { this.items.set([]); this.totalCount.set(0); this.loading.set(false); this.error.set('تعذر تحميل قائمة الطلاب.'); },
    });
  }

  get totalPages(): number { return Math.max(1, Math.ceil(this.totalCount() / this.pageSize)); }

  openForm(): void { this.showForm.set(true); this.fieldErrors.set({}); this.parentsApi.list({ pageIndex: 1, pageSize: 100 }).subscribe({ next: r => this.parents.set(r.data) }); }
  onGregorianDateChange(): void {
    const date = this.form.controls.gregorianBirthDate.value; if (!date) return;
    const [year, month, day] = date.split('-').map(Number);
    const parts = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(year, month - 1, day));
    const values: Record<string, number> = {}; for (const part of parts) if (part.type !== 'literal') values[part.type] = Number(part.value.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
    this.form.patchValue({ hijriBirthYear: values['year'], hijriBirthMonth: values['month'], hijriBirthDay: values['day'] });
  }
  create(): void { if (this.form.invalid) { this.form.markAllAsTouched(); return; } this.saving.set(true); this.fieldErrors.set({}); this.api.create(this.form.getRawValue() as CreateStudent).subscribe({ next: () => { this.saving.set(false); this.form.reset({ birthDateInputSystem: 0 }); this.showForm.set(false); this.load(1); }, error: (e: HttpErrorResponse) => { this.saving.set(false); this.setCreateErrors(e); } }); }
  private setCreateErrors(err: HttpErrorResponse): void { const details = err.error?.errors ?? err.error?.fieldErrors ?? {}; const errors: Record<string, string> = {}; for (const key of ['studentNumber', 'fullName', 'gregorianBirthDate', 'hijriBirthYear', 'hijriBirthMonth', 'hijriBirthDay', 'birthDateInputSystem', 'parentUserId']) { const value = details[key] ?? details[key[0].toUpperCase() + key.slice(1)]; if (Array.isArray(value)) errors[key] = value.join('، '); else if (typeof value === 'string') errors[key] = value; } if (err.status === 409 && !errors['studentNumber']) errors['studentNumber'] = 'رقم الطالب مستخدم بالفعل.'; if (err.status === 400 && !Object.keys(errors).length) this.error.set('تحقق من البيانات المدخلة.'); if (err.status !== 400 && err.status !== 409) this.error.set('تعذر إضافة الطالب.'); this.fieldErrors.set(errors); }
  toggleEnrollments(studentId: number): void { if (this.openStudentId() === studentId) { this.openStudentId.set(null); return; } this.openStudentId.set(studentId); this.api.enrollments(studentId).subscribe({ next: data => this.enrollmentsByStudent.update(all => ({ ...all, [studentId]: data })), error: () => this.setEnrollmentError(studentId, 'تعذر تحميل تسجيلات الطالب.') }); }
  loadBalance(studentId: number): void { this.paymentsApi.balance(studentId).subscribe({ next: data => this.balances.update(all => ({ ...all, [studentId]: data })), error: () => this.balanceErrors.update(all => ({ ...all, [studentId]: 'تعذر تحميل ملخص المدفوعات.' })) }); }
  openEnrollment(studentId: number): void { this.enrollmentStudentId.set(studentId); this.enrollmentErrors.update(all => ({ ...all, [studentId]: '' })); if (!this.sections().length) this.api.sections().subscribe({ next: data => this.sections.set(data), error: () => this.setEnrollmentError(studentId, 'تعذر تحميل الفصول.') }); }
  saveEnrollment(studentId: number): void { const sectionId = this.selectedSection[studentId]; const fromDate = this.fromDates[studentId]; if (!sectionId || !fromDate) { this.setEnrollmentError(studentId, 'اختر الفصل وتاريخ البداية.'); return; } this.api.enroll({ studentId, classSectionId: sectionId, fromDate }).subscribe({ next: () => { this.enrollmentStudentId.set(null); this.toggleEnrollments(studentId); }, error: (e: HttpErrorResponse) => this.setEnrollmentError(studentId, e.status === 404 ? 'الطالب أو الفصل غير موجود.' : e.status === 409 ? 'لا يمكن تسجيل الطالب: يوجد تسجيل متعارض أو مكرر.' : 'تعذر تسجيل الطالب.') }); }
  closeEnrollment(studentId: number, enrollmentId: number): void { const toDate = this.closeDates[enrollmentId]; if (!toDate) { this.setEnrollmentError(studentId, 'اختر تاريخ الإنهاء.'); return; } this.api.closeEnrollment(enrollmentId, toDate).subscribe({ next: () => this.api.enrollments(studentId).subscribe({ next: data => this.enrollmentsByStudent.update(all => ({ ...all, [studentId]: data })) }), error: (e: HttpErrorResponse) => this.setEnrollmentError(studentId, e.status === 404 ? 'التسجيل غير موجود.' : 'تعذر إلغاء التسجيل.') }); }
  private setEnrollmentError(studentId: number, message: string): void { this.enrollmentErrors.update(all => ({ ...all, [studentId]: message })); }
}
