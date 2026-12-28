import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JobsService } from '../../services/jobs.service';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-careers',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './careers.component.html',
  styleUrl: './careers.component.css',
})
export class CareersComponent {
  private readonly fb = inject(FormBuilder);
  private readonly jobs = inject(JobsService);
  private readonly seo = inject(SeoService);
  submitted = false;
  sending = false;
  sent = false;

  readonly form = this.fb.group({
    fullName: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(3)]),
    nationalId: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/^[12]\d{9}$/)]),
    phone: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/^05\d{8}$/)]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    specialization: this.fb.nonNullable.control('', Validators.required),
    experienceYears: this.fb.nonNullable.control('', Validators.required),
    cvLink: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(/^https?:\/\/\S+$/i)]),
    notes: this.fb.nonNullable.control(''),
  });

  async onSubmit(): Promise<void> {
    this.submitted = true;
    if (this.form.invalid || this.sending) {
      this.form.markAllAsTouched();
      return;
    }

    this.sending = true;
    try {
      await this.jobs.submit(this.form.getRawValue());
      this.sent = true;
      this.form.reset();
      this.submitted = false;
    } finally {
      this.sending = false;
    }
  }
  ngOnInit(): void {
  this.seo.set(
    'الوظائف',
    'انضم إلى فريق العمل في مدارس الشروق النموذجية بنجران وقدّم طلب التوظيف للكوادر التعليمية والإدارية.',
    '/careers'
  );
}
  reset(): void {
    this.form.reset();
    this.submitted = false;
    this.sent = false;
  }
}
