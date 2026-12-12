import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  AcademicYearResponse,
  CreateAcademicYearRequest,
  CreateNoticeRequest,
  NoticeResponse,
} from '@core/models/school.model';

@Injectable({ providedIn: 'root' })
export class SchoolOpsService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listAcademicYears(): Observable<ApiResponse<AcademicYearResponse[]>> {
    return this.http.get<ApiResponse<AcademicYearResponse[]>>(`${this.api}/academic-years`);
  }

  createAcademicYear(payload: CreateAcademicYearRequest): Observable<ApiResponse<AcademicYearResponse>> {
    return this.http.post<ApiResponse<AcademicYearResponse>>(`${this.api}/academic-years`, payload);
  }

  updateAcademicYear(id: number, payload: CreateAcademicYearRequest): Observable<ApiResponse<AcademicYearResponse>> {
    return this.http.put<ApiResponse<AcademicYearResponse>>(`${this.api}/academic-years/${id}`, payload);
  }

  deleteAcademicYear(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/academic-years/${id}`);
  }

  listNotices(page = 0, size = 30): Observable<ApiResponse<PageResponse<NoticeResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<NoticeResponse>>>(`${this.api}/notices`, { params });
  }

  createNotice(payload: CreateNoticeRequest): Observable<ApiResponse<NoticeResponse>> {
    return this.http.post<ApiResponse<NoticeResponse>>(`${this.api}/notices`, payload);
  }

  updateNotice(id: number, payload: CreateNoticeRequest): Observable<ApiResponse<NoticeResponse>> {
    return this.http.put<ApiResponse<NoticeResponse>>(`${this.api}/notices/${id}`, payload);
  }

  deleteNotice(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/notices/${id}`);
  }
}
