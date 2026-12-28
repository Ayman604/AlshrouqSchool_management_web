import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SeoService } from '../../core/services/seo.service';
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private readonly seo = inject(SeoService);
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
  mode: 'register' | 'login' = 'register';
  submitted = false;
  showStudentForgot = false;
  readonly form = this.fb.nonNullable.group({
    studentName: ['', [Validators.required, Validators.minLength(3)]],
    nationalId: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    parentPhone: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    grade: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  readonly loginForm = this.fb.nonNullable.group({
    identifier: ['', Validators.required],
    password: ['', Validators.required],
    remember: [false],
  });
  ngOnInit(): void {
  this.seo.set(
    'القبول والتسجيل',
    'قدّم طلب تسجيل طالب جديد أو سجل الدخول إلى بوابة الطلاب في مدارس الشروق النموذجية.',
    '/register'
  );
}
  submitRegister() {
    this.submitted = true;
    if (this.form.valid) this.router.navigateByUrl('/studentsGate/students-home');
  }
  login() {
    this.submitted = true;
    if (this.loginForm.valid) this.router.navigateByUrl('/studentsGate/students-home');
  }
}
