import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import { OnboardSchoolRequest, SchoolResponse, UpdateSchoolRequest } from '@core/models/school.model';

@Injectable({ providedIn: 'root' })
export class SchoolService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/schools`;

  listSchools(page = 0, size = 50): Observable<ApiResponse<PageResponse<SchoolResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<SchoolResponse>>>(this.baseUrl, { params });
  }

  onboardSchool(payload: OnboardSchoolRequest): Observable<ApiResponse<SchoolResponse>> {
    return this.http.post<ApiResponse<SchoolResponse>>(`${this.baseUrl}/onboard`, payload);
  }

  updateSchool(id: number, payload: UpdateSchoolRequest): Observable<ApiResponse<SchoolResponse>> {
    return this.http.put<ApiResponse<SchoolResponse>>(`${this.baseUrl}/${id}`, payload);
  }

  updateStatus(id: number, status: 'ACTIVE' | 'SUSPENDED'): Observable<ApiResponse<SchoolResponse>> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ApiResponse<SchoolResponse>>(`${this.baseUrl}/${id}/status`, {}, { params });
  }
}
