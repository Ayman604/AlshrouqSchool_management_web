import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminNewsService } from '../services/admin-news.service';
import { NewsItem } from '../models/content.model';

@Component({selector:'app-news-list',standalone:true,imports:[RouterLink,DatePipe],templateUrl:'./news-list.component.html',styleUrl:'./news-list.component.css'})
export class NewsListComponent {
  private readonly api = inject(AdminNewsService);
  readonly items = signal<NewsItem[]>([]);
  ngOnInit(): void { this.load(); }
  load(): void { this.api.list({pageSize:10}).subscribe(r => this.items.set(r.items)); }
  hide(id: number): void { this.api.hide(id).subscribe(() => this.load()); }
  restore(id: number): void { this.api.restore(id).subscribe(() => this.load()); }
  permanentDelete(id: number): void {
    if (confirm('This action permanently deletes the item and cannot be undone.')) {
      this.api.permanentDelete(id).subscribe(() => this.load());
    }
  }
}
