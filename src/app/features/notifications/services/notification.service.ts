import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  ManualSendRequest,
  NotificationLogResponse,
  NotificationStatsResponse,
  TemplateRequest,
  TemplateResponse,
} from '@core/models/notification.model';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiBaseUrl}/notifications`;

  listLogs(status?: string, page = 0, size = 30): Observable<ApiResponse<PageResponse<NotificationLogResponse>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PageResponse<NotificationLogResponse>>>(`${this.api}/logs`, { params });
  }

  getStats(): Observable<ApiResponse<NotificationStatsResponse>> {
    return this.http.get<ApiResponse<NotificationStatsResponse>>(`${this.api}/stats`);
  }

  retry(id: number): Observable<ApiResponse<NotificationLogResponse>> {
    return this.http.post<ApiResponse<NotificationLogResponse>>(`${this.api}/${id}/retry`, {});
  }

  sendManual(payload: ManualSendRequest): Observable<ApiResponse<NotificationLogResponse>> {
    return this.http.post<ApiResponse<NotificationLogResponse>>(`${this.api}/send`, payload);
  }

  listTemplates(): Observable<ApiResponse<TemplateResponse[]>> {
    return this.http.get<ApiResponse<TemplateResponse[]>>(`${this.api}/templates`);
  }

  createTemplate(payload: TemplateRequest): Observable<ApiResponse<TemplateResponse>> {
    return this.http.post<ApiResponse<TemplateResponse>>(`${this.api}/templates`, payload);
  }
}
