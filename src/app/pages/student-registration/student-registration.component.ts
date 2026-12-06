import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-student-registration',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './student-registration.component.html',
  styleUrl: './student-registration.component.css',
})
export class StudentRegistrationComponent {
  private readonly fb = inject(FormBuilder);
  private readonly FORM_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLScweq1-mvA414F0qMj-Wf44oK6fSTZSgCv9GgSSurtVLyAyzQ/formResponse';
  submitted = false;
  sending = false;
  sent = false;

  readonly grades = [
    'رياض الأطفال',
    'الصف الأول الابتدائي',
    'الصف الثاني الابتدائي',
    'الصف الثالث الابتدائي',
    'الصف الرابع الابتدائي',
    'الصف الخامس الابتدائي',
    'الصف السادس الابتدائي',
    'الصف الأول المتوسط',
    'الصف الثاني المتوسط',
    'الصف الثالث المتوسط',
    'الصف الأول الثانوي',
    'الصف الثاني الثانوي',
    'الصف الثالث الثانوي',
  ];

  readonly form = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(3)]],
    studentNationalId: ['', [Validators.required, Validators.pattern(/^[12]\d{9}$/)]],
    birthDate: ['', Validators.required],
    grade: ['', Validators.required],
    parentName: ['', [Validators.required, Validators.minLength(3)]],
    parentNationalId: ['', [Validators.required, Validators.pattern(/^[12]\d{9}$/)]],
    parentRelationship: ['', Validators.required],
    parentPhone: ['', [Validators.required, Validators.pattern(/^05\d{8}$/)]],
    parentEmail: ['', [Validators.required, Validators.email]],
    city: ['', Validators.required],
    notes: [''],
  });

  async submit(): Promise<void> {
    this.submitted = true;
    if (this.form.invalid || this.sending) {
      this.form.markAllAsTouched();
      return;
    }

    this.sending = true;
    const f = this.form.getRawValue();
    const body = new URLSearchParams({
      'entry.2005620554': f.studentName,
      'entry.1045781291': f.studentNationalId,
      'entry.1065046570': f.birthDate,
      'entry.1166974658': f.grade,
      'entry.926457386': f.parentName,
      'entry.207437942': f.parentNationalId,
      'entry.2023839554': f.parentRelationship,
      'entry.1451201995': f.parentPhone,
      'entry.536938543': f.parentEmail,
      'entry.955832475': f.city,
      'entry.877239077': f.notes,
    });

    try {
      await fetch(this.FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        body,
      });
      this.sent = true;
      this.form.reset();
      this.submitted = false;
    } finally {
      this.sending = false;
    }
  }

  reset(): void {
    this.form.reset();
    this.submitted = false;
    this.sent = false;
  }
}
