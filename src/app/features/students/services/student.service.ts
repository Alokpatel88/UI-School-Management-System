import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  ActivityResponse,
  AttendanceResponse,
  AttendanceSummaryResponse,
  BulkAttendanceRequest,
  ClassMonthlyAttendanceReport,
  ContactRequest,
  ContactResponse,
  CreateStudentRequest,
  DeactivateStudentRequest,
  DocumentResponse,
  LowAttendanceAlertResponse,
  SchoolClassRequest,
  SchoolClassResponse,
  StudentOverviewResponse,
  StudentResponse,
  UpdateStudentRequest,
} from '@core/models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listStudents(
    page = 0,
    size = 50,
    classId?: string,
    status?: string,
    search?: string,
    batchName?: string
  ): Observable<ApiResponse<PageResponse<StudentResponse>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (classId) params = params.set('classId', classId);
    if (status) params = params.set('status', status);
    if (search) params = params.set('search', search);
    if (batchName) params = params.set('batchName', batchName);
    return this.http.get<ApiResponse<PageResponse<StudentResponse>>>(`${this.api}/students`, { params });
  }

  listStudentsByClass(
    classCode: string,
    section?: string,
    status = 'ACTIVE'
  ): Observable<ApiResponse<PageResponse<StudentResponse>>> {
    let params = new HttpParams().set('status', status).set('size', 100);
    if (section) params = params.set('section', section);
    return this.http.get<ApiResponse<PageResponse<StudentResponse>>>(
      `${this.api}/classes/${encodeURIComponent(classCode)}/students`,
      { params }
    );
  }

  enrollStudent(payload: CreateStudentRequest): Observable<ApiResponse<StudentResponse>> {
    return this.http.post<ApiResponse<StudentResponse>>(`${this.api}/students`, payload);
  }

  getOverview(id: number): Observable<ApiResponse<StudentOverviewResponse>> {
    return this.http.get<ApiResponse<StudentOverviewResponse>>(`${this.api}/students/${id}/overview`);
  }

  updateStudent(id: number, payload: UpdateStudentRequest): Observable<ApiResponse<StudentResponse>> {
    return this.http.put<ApiResponse<StudentResponse>>(`${this.api}/students/${id}`, payload);
  }

  deactivateStudent(id: number, payload: DeactivateStudentRequest): Observable<ApiResponse<StudentResponse>> {
    return this.http.patch<ApiResponse<StudentResponse>>(`${this.api}/students/${id}/deactivate`, payload);
  }

  reactivateStudent(id: number, classId?: string, section?: string): Observable<ApiResponse<StudentResponse>> {
    let params = new HttpParams();
    if (classId) params = params.set('classId', classId);
    if (section) params = params.set('section', section);
    return this.http.patch<ApiResponse<StudentResponse>>(`${this.api}/students/${id}/reactivate`, {}, { params });
  }

  deleteStudent(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/students/${id}`);
  }

  // --- Phase 2: Profile Photo, Document Vault, Multiple Contacts, Activity ---
  uploadPhoto(studentId: number, file: File): Observable<ApiResponse<StudentResponse>> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<ApiResponse<StudentResponse>>(`${this.api}/students/${studentId}/photo`, fd);
  }

  downloadPhoto(studentId: number): Observable<Blob> {
    return this.http.get(`${this.api}/students/${studentId}/photo`, { responseType: 'blob' });
  }

  listDocuments(studentId: number): Observable<ApiResponse<DocumentResponse[]>> {
    return this.http.get<ApiResponse<DocumentResponse[]>>(`${this.api}/students/${studentId}/documents`);
  }

  uploadDocument(
    studentId: number,
    docType: string,
    title: string,
    file: File
  ): Observable<ApiResponse<DocumentResponse>> {
    const fd = new FormData();
    fd.append('file', file);
    const params = new HttpParams().set('docType', docType).set('title', title || file.name);
    return this.http.post<ApiResponse<DocumentResponse>>(
      `${this.api}/students/${studentId}/documents`,
      fd,
      { params }
    );
  }

  downloadDocument(studentId: number, docId: number): Observable<Blob> {
    return this.http.get(`${this.api}/students/${studentId}/documents/${docId}/download`, {
      responseType: 'blob',
    });
  }

  deleteDocument(studentId: number, docId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/students/${studentId}/documents/${docId}`);
  }

  listContacts(studentId: number): Observable<ApiResponse<ContactResponse[]>> {
    return this.http.get<ApiResponse<ContactResponse[]>>(`${this.api}/students/${studentId}/contacts`);
  }

  addContact(studentId: number, payload: ContactRequest): Observable<ApiResponse<ContactResponse>> {
    return this.http.post<ApiResponse<ContactResponse>>(`${this.api}/students/${studentId}/contacts`, payload);
  }

  deleteContact(studentId: number, contactId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/students/${studentId}/contacts/${contactId}`);
  }

  getActivityHistory(studentId: number, page = 0, size = 30): Observable<ApiResponse<PageResponse<ActivityResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<ActivityResponse>>>(
      `${this.api}/students/${studentId}/activity`,
      { params }
    );
  }

  // --- Dynamic Classes ---
  listClasses(): Observable<ApiResponse<SchoolClassResponse[]>> {
    return this.http.get<ApiResponse<SchoolClassResponse[]>>(`${this.api}/classes`);
  }

  createClass(payload: SchoolClassRequest): Observable<ApiResponse<SchoolClassResponse>> {
    return this.http.post<ApiResponse<SchoolClassResponse>>(`${this.api}/classes`, payload);
  }

  seedDefaultClasses(fromClass = 1, toClass = 12): Observable<ApiResponse<SchoolClassResponse[]>> {
    const params = new HttpParams().set('fromClass', fromClass).set('toClass', toClass);
    return this.http.post<ApiResponse<SchoolClassResponse[]>>(`${this.api}/classes/seed-defaults`, {}, { params });
  }

  seedSelectedClasses(classCodes: string[], section = 'A', academicYearId?: number | null): Observable<ApiResponse<SchoolClassResponse[]>> {
    let params = new HttpParams().set('section', section || 'A');
    if (academicYearId) params = params.set('academicYearId', academicYearId);
    return this.http.post<ApiResponse<SchoolClassResponse[]>>(`${this.api}/classes/seed-selected`, classCodes, { params });
  }

  updateClass(id: number, payload: SchoolClassRequest): Observable<ApiResponse<SchoolClassResponse>> {
    return this.http.put<ApiResponse<SchoolClassResponse>>(`${this.api}/classes/${id}`, payload);
  }

  toggleClassStatus(id: number, active: boolean): Observable<ApiResponse<SchoolClassResponse>> {
    const params = new HttpParams().set('active', active);
    return this.http.patch<ApiResponse<SchoolClassResponse>>(`${this.api}/classes/${id}/status`, {}, { params });
  }

  deleteClass(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/classes/${id}`);
  }

  // --- Phase 4: Smart Attendance ---
  markBulkAttendance(payload: BulkAttendanceRequest): Observable<ApiResponse<AttendanceResponse[]>> {
    return this.http.post<ApiResponse<AttendanceResponse[]>>(`${this.api}/attendance/bulk`, payload);
  }

  markSessionAttendance(sessionId: number, payload: BulkAttendanceRequest): Observable<ApiResponse<AttendanceResponse[]>> {
    return this.http.post<ApiResponse<AttendanceResponse[]>>(
      `${this.api}/attendance/session/${sessionId}/bulk`,
      payload
    );
  }

  getClassAttendance(classCode: string, date: string): Observable<ApiResponse<AttendanceResponse[]>> {
    const params = new HttpParams().set('date', date);
    return this.http.get<ApiResponse<AttendanceResponse[]>>(
      `${this.api}/attendance/class/${encodeURIComponent(classCode)}`,
      { params }
    );
  }

  getStudentAttendanceSummary(studentId: number): Observable<ApiResponse<AttendanceSummaryResponse>> {
    return this.http.get<ApiResponse<AttendanceSummaryResponse>>(`${this.api}/attendance/student/${studentId}/summary`);
  }

  getClassMonthlyReport(
    classCode: string,
    month: number,
    year: number,
    threshold = 75
  ): Observable<ApiResponse<ClassMonthlyAttendanceReport>> {
    const params = new HttpParams().set('month', month).set('year', year).set('threshold', threshold);
    return this.http.get<ApiResponse<ClassMonthlyAttendanceReport>>(
      `${this.api}/attendance/reports/class/${encodeURIComponent(classCode)}`,
      { params }
    );
  }

  getLowAttendanceAlerts(threshold = 75): Observable<ApiResponse<LowAttendanceAlertResponse[]>> {
    const params = new HttpParams().set('threshold', threshold);
    return this.http.get<ApiResponse<LowAttendanceAlertResponse[]>>(`${this.api}/attendance/alerts`, { params });
  }
}
