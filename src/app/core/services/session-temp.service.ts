import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';

interface TempValue<T> { value: T; expiresAt: number; }
export const TEMP_KEYS = { pendingVerificationEmail: 'pendingVerificationEmail', resetFlowEmail: 'resetFlowEmail', resetFlowOtp: 'resetFlowOtp' } as const;
export const TEMP_TTL = { verification: 24 * 60 * 60 * 1000, resetFlow: 5 * 60 * 1000 } as const;

@Injectable({ providedIn: 'root' })
export class SessionTempService {
  private readonly storage = inject(StorageService);
  set(key: string, value: string, ttl: number): void { this.storage.set<TempValue<string>>(key, { value, expiresAt: Date.now() + ttl }); }
  get(key: string): string | null {
    const item = this.storage.get<TempValue<string>>(key);
    if (!item || item.expiresAt <= Date.now()) { if (item) this.remove(key); return null; }
    return item.value;
  }
  remove(key: string): void { this.storage.remove(key); }
}
