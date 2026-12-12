import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import { CreateUserRequest, UpdateUserRequest, UserResponse } from '@core/models/auth.model';

@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiBaseUrl}/users`;

  listUsers(role?: string): Observable<ApiResponse<PageResponse<UserResponse>>> {
    let params = new HttpParams().set('size', 100);
    if (role) params = params.set('role', role);
    return this.http.get<ApiResponse<PageResponse<UserResponse>>>(this.api, { params });
  }

  createUser(payload: CreateUserRequest): Observable<ApiResponse<UserResponse>> {
    return this.http.post<ApiResponse<UserResponse>>(this.api, payload);
  }

  updateUser(id: number, payload: UpdateUserRequest): Observable<ApiResponse<UserResponse>> {
    return this.http.put<ApiResponse<UserResponse>>(`${this.api}/${id}`, payload);
  }

  toggleUserStatus(id: number, enabled: boolean): Observable<ApiResponse<UserResponse>> {
    const params = new HttpParams().set('enabled', enabled);
    return this.http.patch<ApiResponse<UserResponse>>(`${this.api}/${id}/status`, {}, { params });
  }
}
