import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AttendanceService, AttendanceStatus, AttendanceStudent, TeacherSection } from '../services/attendance.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './attendance.component.html',
  styles: [`
    :host { display:block; direction:rtl; }
    .attendance { min-height:72vh; padding:1.25rem; background:var(--bg-light); }
    .card { max-width:900px; margin:auto; padding:1rem; background:var(--white); border-radius:var(--radius); box-shadow:var(--shadow-md); }
    h1 { color:var(--navy); font-size:1.35rem; } .filters { display:grid; gap:.75rem; grid-template-columns:1fr 1fr; padding:1rem; background:#f8fafc; border:1px solid #e5e7eb; border-radius:var(--radius); }
    label { font-weight:700; } input, select { width:100%; margin-top:.3rem; } .students { display:grid; gap:.7rem; margin-top:1rem; }
    .student { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.8rem; border:1px solid #e5e7eb; border-radius:var(--radius); }
    .number { color:var(--text-muted); font-size:.85rem; } .status { display:block; color:#6b7280; font-size:.8rem; margin-top:.25rem; } .actions { display:flex; gap:.4rem; min-width:300px; }
    button { flex:1; border:1px solid var(--navy); border-radius:7px; padding:.55rem .3rem; background:var(--white); color:var(--navy); }
    button.selected { background:var(--navy); color:#fff; } button:disabled { opacity:.55; }
    .message { margin-top:1rem; padding:.7rem; border-radius:7px; background:#fff7df; color:#795b00; }
    @media (max-width:520px) { .filters { grid-template-columns:1fr; } }
  `],
})
export class AttendanceComponent implements OnInit {
  private readonly attendance = inject(AttendanceService);
  readonly date = signal(new Date().toISOString().slice(0, 10));
  readonly sectionId = signal<number | null>(null);
  readonly sections = signal<TeacherSection[]>([]);
  readonly students = signal<AttendanceStudent[]>([]);
  readonly loading = signal(false);
  readonly message = signal('');

  ngOnInit(): void {
    this.attendance.listMySections().subscribe({
      next: (sections) => { this.sections.set(sections); if (sections.length) { this.sectionId.set(sections[0].classSectionId); this.load(); } },
      error: () => this.message.set('تعذر تحميل الشعب المسجلة لك.')
    });
  }

  load(): void {
    const sectionId = this.sectionId();
    if (!sectionId || !this.date()) return;
    this.loading.set(true); this.message.set('');
    this.attendance.listSection(sectionId, this.date()).subscribe({
      next: (students) => { this.students.set(students); this.loading.set(false); },
      error: (error) => { this.students.set([]); this.loading.set(false); this.message.set(this.serverMessage(error, 'هذا اليوم غير معرّف من الإدارة أو تعذر تحميل القائمة.')); },
    });
  }

  choose(student: AttendanceStudent, status: AttendanceStatus): void {
    const old = student.status;
    this.students.update((items) => items.map((item) => item === student ? { ...item, status } : item));
    this.attendance.record(student.studentId, this.date(), status).subscribe({
      error: (error) => { this.students.update((items) => items.map((item) => item.studentId === student.studentId ? { ...item, status: old } : item)); this.message.set(this.serverMessage(error, 'تعذر حفظ الحالة، حاول مرة أخرى.')); },
    });
  }

  private serverMessage(error: { status?: number; error?: unknown }, fallback: string): string {
    if (error.status === 400) {
      if (typeof error.error === 'string') return error.error;
      if (error.error && typeof error.error === 'object') {
        const body = error.error as { message?: unknown; detail?: unknown; title?: unknown };
        if (body.message != null) return String(body.message);
        if (body.detail != null) return String(body.detail);
        if (body.title != null) return String(body.title);
      }
    }
    return fallback;
  }
}
