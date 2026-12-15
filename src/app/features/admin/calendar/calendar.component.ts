import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

interface CalendarDay { date: string; isSchoolDay: boolean; }
interface CalendarCell { date: string; day: number; state: 'school' | 'holiday' | 'undefined'; }

@Component({
  selector: 'app-admin-calendar',
  standalone: true,
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.css',
})
export class CalendarComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/calendar/days`;
  readonly month = signal(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  readonly cells = signal<CalendarCell[]>([]);
  readonly message = signal('');
  readonly loading = signal(false);
  private readonly days = signal(new Map<string, boolean>());

  ngOnInit(): void { this.loadMonth(); }

  monthTitle(): string { return this.month().toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' }); }
  previousMonth(): void { this.changeMonth(-1); }
  nextMonth(): void { this.changeMonth(1); }

  toggle(cell: CalendarCell): void {
    const previous = this.days().get(cell.date);
    const next = previous === true ? false : true;
    const updated = new Map(this.days()); updated.set(cell.date, next); this.days.set(updated);
    this.refreshCells(); this.message.set('');
    this.http.post(this.url, { date: cell.date, isSchoolDay: next }).subscribe({
      error: () => { const rollback = new Map(this.days()); if (previous === undefined) rollback.delete(cell.date); else rollback.set(cell.date, previous); this.days.set(rollback); this.refreshCells(); this.message.set('تعذر حفظ اليوم.'); },
    });
  }

  private changeMonth(offset: number): void { const current = this.month(); this.month.set(new Date(current.getFullYear(), current.getMonth() + offset, 1)); this.loadMonth(); }
  private loadMonth(): void {
    const current = this.month(), year = current.getFullYear(), month = current.getMonth();
    const from = this.format(new Date(year, month, 1)), to = this.format(new Date(year, month + 1, 0));
    this.loading.set(true); this.message.set('');
    const params = new HttpParams().set('from', from).set('to', to);
    this.http.get<CalendarDay[]>(this.url, { params }).subscribe({
      next: (items) => { this.days.set(new Map(items.map((item) => [item.date.slice(0, 10), item.isSchoolDay]))); this.refreshCells(); this.loading.set(false); },
      error: () => { this.days.set(new Map()); this.refreshCells(); this.loading.set(false); this.message.set('تعذر تحميل أيام الدوام.'); },
    });
  }
  private refreshCells(): void {
    const current = this.month(), year = current.getFullYear(), month = current.getMonth(), count = new Date(year, month + 1, 0).getDate();
    const leading = (new Date(year, month, 1).getDay() + 1) % 7;
    const cells: CalendarCell[] = Array.from({ length: leading }, () => ({ date: '', day: 0, state: 'undefined' }));
    for (let day = 1; day <= count; day++) { const date = this.format(new Date(year, month, day)); const value = this.days().get(date); cells.push({ date, day, state: value === true ? 'school' : value === false ? 'holiday' : 'undefined' }); }
    this.cells.set(cells);
  }
  private format(date: Date): string { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
}
