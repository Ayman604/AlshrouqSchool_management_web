import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminFeeItemsService } from '../services/admin-fee-items.service';
import { AdminStudentsService } from '../services/admin-students.service';
import { ClassSection } from '../models/enrollment.model';
import { FeeItem } from '../models/fee-item.model';

@Component({
  selector: 'app-fee-items',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './fee-items.component.html',
  styleUrl: './fee-items.component.css',
})
export class FeeItemsComponent {
  private readonly api = inject(AdminFeeItemsService);
  private readonly sectionsApi = inject(AdminStudentsService);

  readonly items = signal<FeeItem[]>([]);
  readonly sections = signal<ClassSection[]>([]);
  readonly stages = [1, 2, 3, 4, 5, 6];

  show = false;
  name = '';
  amount = 0;
  academicYearId = 0;
  scope: 'stage' | 'grades' = 'stage';
  stage = 1;
  gradeIds: number[] = [];
  error = '';

  ngOnInit(): void {
    this.load();
    this.sectionsApi.sections().subscribe(x => this.sections.set(x));
  }

  load(): void {
    this.api.list().subscribe({
      next: x => this.items.set(x),
      error: () => (this.error = 'تعذر تحميل بنود الرسوم.'),
    });
  }

  get years(): ClassSection['academicYear'][] {
    return this.sections()
      .map(x => x.academicYear)
      .filter((x, i, a) => x && a.findIndex(y => y?.id === x.id) === i);
  }

  get grades(): { id: number; name: string }[] {
    return this.sections()
      .map(x => ({ id: x.gradeId, name: x.gradeName }))
      .filter((x, i, a) => a.findIndex(y => y.id === x.id) === i);
  }

  stageName(stage: number | null | undefined): string {
    const names: Record<number, string> = {
      1: 'حضانة',
      2: 'روضة',
      3: 'ابتدائي',
      4: 'متوسط',
      5: 'ثانوي',
      6: 'تربية خاصة',
    };
    return stage != null ? (names[stage] ?? String(stage)) : 'كل الصفوف';
  }

  yearName(id: number): string {
    return this.years.find(year => year?.id === id)?.name ?? `#${id}`;
  }

  toggleGrade(id: number): void {
    this.gradeIds = this.gradeIds.includes(id)
      ? this.gradeIds.filter(x => x !== id)
      : [...this.gradeIds, id];
  }

  save(): void {
    this.error = '';
    this.api
      .create({
        name: this.name,
        amount: this.amount,
        academicYearId: this.academicYearId,
        ...(this.scope === 'stage' ? { stage: this.stage } : { gradeIds: this.gradeIds }),
      })
      .subscribe({
        next: () => {
          this.show = false;
          this.load();
          this.name = '';
          this.amount = 0;
        },
        error: () => (this.error = 'تعذر حفظ بند الرسوم.'),
      });
  }
}
