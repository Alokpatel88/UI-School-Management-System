import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import { AuthResponse, LoginRequest } from '@core/models/auth.model';
import { DeviceService } from '@core/services/device.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly deviceService = inject(DeviceService);
  private readonly SESSION_KEY = 'sms_auth_session';

  private readonly sessionSignal = signal<AuthResponse | null>(this.loadSession());

  readonly session = this.sessionSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.sessionSignal()?.accessToken);
  readonly role = computed(() => this.sessionSignal()?.role ?? '');
  readonly schoolCode = computed(() => this.sessionSignal()?.schoolCode ?? '');
  readonly isSuperAdmin = computed(() => this.role() === 'SUPER_ADMIN');

  login(email: string, password: string): Observable<ApiResponse<AuthResponse>> {
    const payload: LoginRequest = {
      email: email.trim(),
      password,
      deviceId: this.deviceService.getDeviceId(),
      platform: 'WEB',
    };
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiBaseUrl}/auth/login`, payload)
      .pipe(tap((res) => res.data && this.saveSession(res.data)));
  }

  refreshToken(): Observable<ApiResponse<AuthResponse>> {
    const current = this.sessionSignal();
    return this.http
      .post<ApiResponse<AuthResponse>>(`${environment.apiBaseUrl}/auth/refresh`, {
        refreshToken: current?.refreshToken,
        deviceId: this.deviceService.getDeviceId(),
      })
      .pipe(tap((res) => res.data && this.saveSession(res.data)));
  }

  logout(): void {
    const deviceId = this.deviceService.getDeviceId();
    if (this.isAuthenticated()) {
      this.http
        .post(`${environment.apiBaseUrl}/auth/logout?deviceId=${encodeURIComponent(deviceId)}`, {})
        .subscribe({ error: () => {} });
    }
    this.clearSession();
    this.router.navigate(['/login']);
  }

  getAccessToken(): string | null {
    return this.sessionSignal()?.accessToken ?? null;
  }

  clearSession(): void {
    localStorage.removeItem(this.SESSION_KEY);
    this.sessionSignal.set(null);
  }

  private saveSession(data: AuthResponse): void {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(data));
    this.sessionSignal.set(data);
  }

  private loadSession(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthResponse) : null;
    } catch {
      return null;
    }
  }
}
