import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class StorageService {
  set<T>(key: string, value: T): void { sessionStorage.setItem(key, JSON.stringify(value)); }
  get<T>(key: string): T | null {
    try { const value = sessionStorage.getItem(key); return value ? JSON.parse(value) as T : null; } catch { return null; }
  }
  remove(key: string): void { sessionStorage.removeItem(key); }
}
