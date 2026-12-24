import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../services/dashboard.service';
import { DashboardStats, AdminActivityItem } from '../models/dashboard.model';
import { LoadingSkeletonComponent } from '../shared/loading-skeleton/loading-skeleton.component';
Chart.register(...registerables);
@Component({
  selector: 'app-admin-dashboard-new',
  standalone: true,
  imports: [LoadingSkeletonComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements AfterViewInit, OnDestroy {
  private readonly service = inject(DashboardService);
  readonly stats = signal<DashboardStats | null>(null);
  readonly activity = signal<AdminActivityItem[]>([]);
  readonly loading = signal(true);
  @ViewChild('chartCanvas', { static: false }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart;
  ngAfterViewInit(): void {
    this.service.loadStats().subscribe({
      next: (s) => {
        this.stats.set(s);
        this.createOrUpdateChart();
      },
      error: () => this.loading.set(false),
      complete: () => this.loading.set(false),
    });
    this.service.loadRecentActivity().subscribe((a) => this.activity.set(a));
  }
  private createOrUpdateChart(): void {
    const s = this.stats();
    if (!s || !this.canvasRef) return;
    const data = [s.publishedNews + s.publishedPride, s.draftNews + s.draftPride];
    if (this.chart) {
      this.chart.data.datasets[0].data = data;
      this.chart.update();
    } else
      this.chart = new Chart(this.canvasRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: ['منشور', 'مسودة'],
          datasets: [{ data, backgroundColor: ['#10b981', '#f59e0b'] }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      });
  }
  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
