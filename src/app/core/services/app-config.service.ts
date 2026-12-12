import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { ApiResponse, AppConfigResponse } from '@core/models/api-response.model';
import { environment } from '@env/environment';

/**
 * Fetches public platform configuration (maintenance mode, mobile app versions)
 * from GET /api/v1/public/app-config without requiring authentication.
 */
@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private readonly http = inject(HttpClient);
  readonly config = signal<AppConfigResponse | null>(null);
  readonly maintenanceMode = signal(false);

  loadPublicConfig(): void {
    this.http.get<ApiResponse<AppConfigResponse>>(`${environment.apiBaseUrl}/public/app-config`).subscribe({
      next: (res) => {
        if (res.data) {
          this.config.set(res.data);
          this.maintenanceMode.set(res.data.maintenanceMode);
        }
      },
      error: () => {
        // Silently ignore on public landing if backend is temporarily unreachable
      },
    });
  }
}
