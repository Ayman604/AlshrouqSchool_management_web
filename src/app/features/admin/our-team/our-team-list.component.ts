import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

import { AdminOurTeamService } from '../services/admin-our-team.service';
import { OurTeamItem } from '../../../models/our-team.model';
import { PAGINATION } from '../models/pagination.model';

@Component({
  selector: 'app-our-team-list',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './our-team-list.component.html',
  styleUrl: './our-team-list.component.css',
})
export class OurTeamListComponent {
  private readonly api = inject(AdminOurTeamService);
  private readonly toastr = inject(ToastrService);

  readonly items = signal<OurTeamItem[]>([]);
  readonly loading = signal(false);
  readonly pageIndex = signal(1);
  readonly totalPages = signal(1);
  readonly pageSize = PAGINATION.MAX_PAGE_SIZE;

  constructor() {
    this.load();
  }

  load(pageIndex = this.pageIndex()): void {
    this.loading.set(true);
    this.pageIndex.set(pageIndex);

    this.api.list({ pageIndex, pageSize: this.pageSize }).subscribe({
      next: (response) => {
        this.items.set(response.items);
        this.totalPages.set(Math.max(1, response.totalPages));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.items.set([]);
        this.totalPages.set(1);
        this.toastr.error('تعذر تحميل المعلمين.');
      },
    });
  }

  hide(id: number): void {
    this.api.hide(id).subscribe({
      next: () => {
        this.toastr.success('تم إخفاء المعلم.');
        this.load();
      },
      error: () => this.toastr.error('تعذر إخفاء المعلم.'),
    });
  }

  restore(id: number): void {
    this.api.restore(id).subscribe({
      next: () => {
        this.toastr.success('تم استرجاع المعلم.');
        this.load();
      },
      error: () => this.toastr.error('تعذر استرجاع المعلم.'),
    });
  }

  delete(id: number): void {
    if (!confirm('هل تريد حذف المعلم؟')) {
      return;
    }

    this.api.delete(id).subscribe({
      next: () => {
        this.toastr.success('تم حذف المعلم.');
        this.load();
      },
      error: () => this.toastr.error('تعذر حذف المعلم.'),
    });
  }

  permanentDelete(id: number): void {
    if (!confirm('هذا الحذف نهائي ولا يمكن التراجع عنه. هل تريد المتابعة؟')) {
      return;
    }

    this.api.permanentDelete(id).subscribe({
      next: () => {
        this.toastr.success('تم الحذف النهائي.');
        this.load();
      },
      error: () => this.toastr.error('تعذر تنفيذ الحذف النهائي.'),
    });
  }

  teacherName(item: OurTeamItem): string {
    return item.mediaAttachments?.[0]?.fileName || 'معلم';
  }
}
