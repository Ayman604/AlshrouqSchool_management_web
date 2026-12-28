import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, of, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthStateService } from './auth-state.service';
import {
  AuthenticationResponse,
  ChangePasswordRequest,
  DeleteAccountRequest,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyEmailRequest,
  VerifyOtpRequest,
} from '../models/auth.models';
import { User } from '../models/user.model';
import { SKIP_GLOBAL_ERROR } from '../tokens/http-context.tokens';
import { HttpContext } from '@angular/common/http';
import { clearCsrfToken } from '../interceptors/csrf-token.store';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly state = inject(AuthStateService);

  private readonly baseUrl = `${environment.apiUrl}/Authentication`;
  private static readonly LOGGED_IN_KEY = 'isLoggedIn';

  // static hasSessionHint(): boolean {
  //   return AuthService.getStorage()?.getItem(AuthService.LOGGED_IN_KEY) === '1';
  // }

  static hasSessionHint(): boolean {
  return AuthService.getStorage()?.getItem(AuthService.LOGGED_IN_KEY) === '1';
}

  private publicContext(skipGlobalError = false): HttpContext {
    let context = new HttpContext();
    if (skipGlobalError) {
      context = context.set(SKIP_GLOBAL_ERROR, true);
    }
    return context;
  }

  login(request: LoginRequest): Observable<AuthenticationResponse> {
    return this.http
      .post<AuthenticationResponse>(`${this.baseUrl}/login`, request)
      .pipe(
        tap((response) => {
          this.applyAuthResponse(response);
        }),
      );
  }

  register(request: RegisterRequest): Observable<AuthenticationResponse> {
    return this.http
      .post<AuthenticationResponse>(`${this.baseUrl}/register`, request)
      .pipe(
        tap((response) => {
          this.applyAuthResponse(response);
        }),
      );
  }

  loadCurrentUser(): Observable<User | null> {
    return this.http
      .get<User>(`${this.baseUrl}/CurrentUser`, {
        context: this.publicContext(true),
      })
      .pipe(
        tap((user) => {
          this.state.setUser(user);
          this.state.markInitialized();
          AuthService.getStorage()?.setItem(AuthService.LOGGED_IN_KEY, '1');
        }),
        catchError(() => {
          this.state.clear();
          this.state.markInitialized();
          AuthService.getStorage()?.removeItem(AuthService.LOGGED_IN_KEY);
          return of(null);
        }),
      );
  }

logout(): Observable<void> {
  return this.http
    .post<void>(`${this.baseUrl}/logout`, {}, {
      context: this.publicContext(true),
    })
    .pipe(
      finalize(() => {
        this.state.clear();
        clearCsrfToken();
        AuthService.getStorage()?.removeItem(AuthService.LOGGED_IN_KEY);
      }),
    );
}


forgotPassword(request: ForgotPasswordRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/forgot-password`, request, {
    context: this.publicContext(true),
  });
}

verifyOtp(request: VerifyOtpRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/verify-otp`, request, {
    context: this.publicContext(true),
  });
}

resetPassword(request: ResetPasswordRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/reset-password`, request, {
    context: this.publicContext(true),
  });
}

changePassword(request: ChangePasswordRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/change-password`, request, {
    context: this.publicContext(true),
  });
}

deleteAccount(request: DeleteAccountRequest): Observable<void> {
  return this.http
    .post<void>(`${this.baseUrl}/delete-account`, request, {
      context: this.publicContext(true),
    })
    .pipe(
      finalize(() => {
        this.state.clear();
        AuthService.getStorage()?.removeItem(AuthService.LOGGED_IN_KEY);
      }),
    );
}

verifyEmail(request: VerifyEmailRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/verify-email`, request, {
    context: this.publicContext(true),
  });
}

verifyResetOtp(request: VerifyOtpRequest): Observable<void> {
  return this.http.post<void>(`${this.baseUrl}/verify-reset-otp`, request, {
    context: this.publicContext(true),
  });
}

clearLocalState(): void {
  this.state.clear();
  AuthService.getStorage()?.removeItem(AuthService.LOGGED_IN_KEY); 
}

  private applyAuthResponse(response: AuthenticationResponse): void {
    const user: User = {
      nationalID: response.nationalID,
      displayName: response.displayName,
      roles: response.roles ?? [],
    };

    this.state.setUser(user);
    this.state.markInitialized();
    AuthService.getStorage()?.setItem(AuthService.LOGGED_IN_KEY, '1');
    
    
  }

  defaultRoute(): string {
    const roles = this.state.roles();
    if (roles.includes('SuperAdmin') || roles.includes('Admin')) return '/admin/dashboard';
    if (roles.includes('Teacher')) return '/teacher-portal';
    if (roles.includes('Parent')) return '/parent-portal';
    if (roles.includes('Student')) return '/student-portal';
    return '/';
  }

  private static getStorage(): Storage | null {
  return typeof localStorage !== 'undefined' ? localStorage : null;
}
}
