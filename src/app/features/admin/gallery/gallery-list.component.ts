import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminGalleryService } from '../services/admin-gallery.service';
import { GalleryItem } from '../models/content.model';
@Component({
  selector: 'app-gallery-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './gallery-list.component.html',
  styleUrl: './gallery-list.component.css',
})
export class GalleryListComponent {
  private readonly api = inject(AdminGalleryService);
  readonly items = signal<GalleryItem[]>([]);
  readonly page = signal(1);
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.api
      .list({ pageIndex: this.page(), pageSize: 10 })
      .subscribe((r) => this.items.set(r.items));
  }
  hide(id: number): void {
    this.api.hide(id).subscribe(() => this.load());
  }
  restore(id: number): void {
    this.api.restore(id).subscribe(() => this.load());
  }
  permanentDelete(id: number): void {
    if (confirm('This action permanently deletes the item and cannot be undone.'))
      this.api.permanentDelete(id).subscribe(() => this.load());
  }
}
