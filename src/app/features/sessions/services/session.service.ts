import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  CancelSessionRequest,
  RescheduleSessionRequest,
  SessionAttendanceSummary,
  SessionRequest,
  SessionResponse,
} from '@core/models/session.model';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiBaseUrl}/sessions`;

  listSessions(
    classCode?: string,
    teacherId?: number,
    status?: string,
    fromDate?: string,
    toDate?: string,
    page = 0,
    size = 50
  ): Observable<ApiResponse<PageResponse<SessionResponse>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (classCode) params = params.set('classCode', classCode);
    if (teacherId) params = params.set('teacherId', teacherId);
    if (status) params = params.set('status', status);
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);
    return this.http.get<ApiResponse<PageResponse<SessionResponse>>>(this.api, { params });
  }

  createSession(payload: SessionRequest): Observable<ApiResponse<SessionResponse>> {
    return this.http.post<ApiResponse<SessionResponse>>(this.api, payload);
  }

  updateSession(id: number, payload: SessionRequest): Observable<ApiResponse<SessionResponse>> {
    return this.http.put<ApiResponse<SessionResponse>>(`${this.api}/${id}`, payload);
  }

  rescheduleSession(id: number, payload: RescheduleSessionRequest): Observable<ApiResponse<SessionResponse>> {
    return this.http.patch<ApiResponse<SessionResponse>>(`${this.api}/${id}/reschedule`, payload);
  }

  cancelSession(id: number, payload?: CancelSessionRequest): Observable<ApiResponse<SessionResponse>> {
    return this.http.patch<ApiResponse<SessionResponse>>(`${this.api}/${id}/cancel`, payload ?? {});
  }

  updateStatus(id: number, status: string): Observable<ApiResponse<SessionResponse>> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ApiResponse<SessionResponse>>(`${this.api}/${id}/status`, {}, { params });
  }

  deleteSession(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/${id}`);
  }

  getSessionAttendance(id: number): Observable<ApiResponse<SessionAttendanceSummary[]>> {
    return this.http.get<ApiResponse<SessionAttendanceSummary[]>>(`${this.api}/${id}/attendance`);
  }
}
