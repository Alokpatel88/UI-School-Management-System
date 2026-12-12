import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  CreateTeacherRequest,
  MarkSalaryPaidRequest,
  PayrollSummaryResponse,
  SalaryResponse,
  TeacherResponse,
  UpdateTeacherRequest,
  UpsertSalaryRequest,
} from '@core/models/staff.model';

@Injectable({ providedIn: 'root' })
export class StaffService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listTeachers(status?: string): Observable<ApiResponse<PageResponse<TeacherResponse>>> {
    let params = new HttpParams().set('size', 100);
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PageResponse<TeacherResponse>>>(`${this.api}/teachers`, { params });
  }

  createTeacher(payload: CreateTeacherRequest): Observable<ApiResponse<TeacherResponse>> {
    return this.http.post<ApiResponse<TeacherResponse>>(`${this.api}/teachers`, payload);
  }

  updateTeacher(id: number, payload: UpdateTeacherRequest): Observable<ApiResponse<TeacherResponse>> {
    return this.http.put<ApiResponse<TeacherResponse>>(`${this.api}/teachers/${id}`, payload);
  }

  updateTeacherStatus(id: number, status: string): Observable<ApiResponse<TeacherResponse>> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ApiResponse<TeacherResponse>>(`${this.api}/teachers/${id}/status`, {}, { params });
  }

  deleteTeacher(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/teachers/${id}`);
  }

  // Monthly Payroll
  generateMonthlyPayroll(month: number, year: number): Observable<ApiResponse<SalaryResponse[]>> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.post<ApiResponse<SalaryResponse[]>>(`${this.api}/salaries/generate`, {}, { params });
  }

  listSalaries(month: number, year: number): Observable<ApiResponse<SalaryResponse[]>> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get<ApiResponse<SalaryResponse[]>>(`${this.api}/salaries`, { params });
  }

  updateSalary(id: number, payload: UpsertSalaryRequest): Observable<ApiResponse<SalaryResponse>> {
    return this.http.put<ApiResponse<SalaryResponse>>(`${this.api}/salaries/${id}`, payload);
  }

  markSalaryPaid(id: number, payload: MarkSalaryPaidRequest): Observable<ApiResponse<SalaryResponse>> {
    return this.http.patch<ApiResponse<SalaryResponse>>(`${this.api}/salaries/${id}/pay`, payload);
  }

  getPayrollSummary(month: number, year: number): Observable<ApiResponse<PayrollSummaryResponse>> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get<ApiResponse<PayrollSummaryResponse>>(`${this.api}/salaries/summary`, { params });
  }
}
