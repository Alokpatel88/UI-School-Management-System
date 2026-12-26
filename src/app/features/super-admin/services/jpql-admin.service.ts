import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

export interface JpqlExecuteRequest {
  jpql: string;
  maxResults: number | null;
  nativeSql: boolean;
}

export interface JpqlExecuteResponse {
  queryType: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  affectedRows: number | null;
  executionTimeMs: number;
}

export interface EntitySchemaDto {
  entityName: string;
  fields: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class JpqlAdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin/jpql`;

  executeQuery(payload: JpqlExecuteRequest): Observable<ApiResponse<JpqlExecuteResponse>> {
    return this.http.post<ApiResponse<JpqlExecuteResponse>>(`${this.baseUrl}/execute`, payload);
  }

  getEntities(): Observable<ApiResponse<EntitySchemaDto[]>> {
    return this.http.get<ApiResponse<EntitySchemaDto[]>>(`${this.baseUrl}/entities`);
  }
}
