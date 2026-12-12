import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse } from '@core/models/api-response.model';
import { DashboardAnalyticsResponse } from '@core/models/dashboard.model';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  getAnalytics(
    classCode?: string,
    fromDate?: string,
    toDate?: string
  ): Observable<ApiResponse<DashboardAnalyticsResponse>> {
    let params = new HttpParams();
    if (classCode) params = params.set('classCode', classCode);
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get<ApiResponse<DashboardAnalyticsResponse>>(`${this.api}/dashboard/analytics`, { params });
  }

  exportFees(format: 'PDF' | 'EXCEL', classCode?: string): Observable<Blob> {
    let params = new HttpParams().set('format', format);
    if (classCode) params = params.set('classCode', classCode);
    return this.http.get(`${this.api}/reports/export/fees`, { params, responseType: 'blob' });
  }

  exportAttendance(
    format: 'PDF' | 'EXCEL',
    classCode?: string,
    fromDate?: string,
    toDate?: string
  ): Observable<Blob> {
    let params = new HttpParams().set('format', format);
    if (classCode) params = params.set('classCode', classCode);
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get(`${this.api}/reports/export/attendance`, { params, responseType: 'blob' });
  }
}
