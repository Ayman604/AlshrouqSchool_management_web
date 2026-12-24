import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { AuthStateService } from '../../../core/auth/auth-state.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css',
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthStateService);
  private readonly service = inject(AuthService);
  private readonly router = inject(Router);
  readonly open = signal(true);
  toggle(): void {
    this.open.update((v) => !v);
  }

  closeMenu(): void {
    this.open.set(false);
  }
 logout(): void {
  this.service.logout().subscribe({
    complete: () => {
      void this.router.navigateByUrl('/admin/login');
    },
  });
}
}
