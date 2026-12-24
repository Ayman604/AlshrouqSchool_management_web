import { Component, inject, model, output, signal } from '@angular/core';
import { AdminGalleryService } from '../../services/admin-gallery.service';
import { GalleryItem, MediaType } from '../../models/content.model';
@Component({
  selector: 'app-media-picker',
  standalone: true,
  templateUrl: './media-picker.component.html',
  styleUrl: './media-picker.component.css',
})
export class MediaPickerComponent {
  private readonly api = inject(AdminGalleryService);
  readonly open = model(false);
  readonly selectedIds = model<number[]>([]);
  readonly confirmed = output<number[]>();
  readonly items = signal<GalleryItem[]>([]);
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly selectedSet = signal<Set<number>>(new Set());
  readonly search = signal('');
  readonly type = signal<MediaType | undefined>(undefined);
  load(): void {
    this.api
      .list({ pageIndex: this.page(), pageSize: 10, search: this.search(), type: this.type() })
      .subscribe((r) => {
        this.items.set(r.items);
        this.totalPages.set(r.totalPages);
      });
  }
  toggleSelection(id: number): void {
    const next = new Set(this.selectedSet());
    next.has(id) ? next.delete(id) : next.add(id);
    this.selectedSet.set(next);
  }
  isSelected(id: number): boolean {
    return this.selectedSet().has(id);
  }
  onPageChange(page: number): void {
    this.page.set(page);
    this.load();
  }
  confirm(): void {
    const ids = Array.from(this.selectedSet());
    this.selectedIds.set(ids);
    this.confirmed.emit(ids);
    this.open.set(false);
  }
}
