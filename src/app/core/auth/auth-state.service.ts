import { Injectable, computed, signal } from '@angular/core';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class AuthStateService {
  readonly user = signal<User | null>(null);

  readonly initialized = signal(false);

  readonly isAuthenticated = computed(() => this.user() !== null);

  readonly roles = computed(() => this.user()?.roles ?? []);

  readonly isSuperAdmin = computed(() =>
    this.roles().includes('SuperAdmin'),
  );
  readonly isAdmin = computed(() =>
    this.roles().includes('SuperAdmin') || this.roles().includes('Admin'),
);

  setUser(user: User): void {
    this.user.set(user);
  }

  clear(): void {
    this.user.set(null);
  }

  markInitialized(): void {
    this.initialized.set(true);
  }
}
