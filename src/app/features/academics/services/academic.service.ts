import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import {
  BulkMarksRequest,
  ClassResultSheetResponse,
  ExamRequest,
  ExamResponse,
  MarkResponse,
  StudentReportCardResponse,
  SubjectRequest,
  SubjectResponse,
} from '@core/models/academic.model';

@Injectable({ providedIn: 'root' })
export class AcademicService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listSubjects(classCode: string): Observable<ApiResponse<SubjectResponse[]>> {
    return this.http.get<ApiResponse<SubjectResponse[]>>(
      `${this.api}/subjects/class/${encodeURIComponent(classCode)}`
    );
  }

  createSubject(payload: SubjectRequest): Observable<ApiResponse<SubjectResponse>> {
    return this.http.post<ApiResponse<SubjectResponse>>(`${this.api}/subjects`, payload);
  }

  seedDefaultSubjects(classCode: string): Observable<ApiResponse<SubjectResponse[]>> {
    return this.http.post<ApiResponse<SubjectResponse[]>>(
      `${this.api}/subjects/class/${encodeURIComponent(classCode)}/seed-defaults`,
      {}
    );
  }

  updateSubject(id: number, payload: SubjectRequest): Observable<ApiResponse<SubjectResponse>> {
    return this.http.put<ApiResponse<SubjectResponse>>(`${this.api}/subjects/${id}`, payload);
  }

  deleteSubject(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/subjects/${id}`);
  }

  listExams(classCode?: string): Observable<ApiResponse<ExamResponse[]>> {
    let params = new HttpParams();
    if (classCode) params = params.set('classCode', classCode);
    return this.http.get<ApiResponse<ExamResponse[]>>(`${this.api}/exams`, { params });
  }

  createExam(payload: ExamRequest): Observable<ApiResponse<ExamResponse>> {
    return this.http.post<ApiResponse<ExamResponse>>(`${this.api}/exams`, payload);
  }

  updateExam(id: number, payload: ExamRequest): Observable<ApiResponse<ExamResponse>> {
    return this.http.put<ApiResponse<ExamResponse>>(`${this.api}/exams/${id}`, payload);
  }

  updateExamStatus(id: number, status: string): Observable<ApiResponse<ExamResponse>> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<ApiResponse<ExamResponse>>(`${this.api}/exams/${id}/status`, {}, { params });
  }

  deleteExam(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/exams/${id}`);
  }

  saveBulkMarks(payload: BulkMarksRequest): Observable<ApiResponse<MarkResponse[]>> {
    return this.http.post<ApiResponse<MarkResponse[]>>(`${this.api}/results/marks/bulk`, payload);
  }

  getClassResultSheet(classCode: string, examId: number): Observable<ApiResponse<ClassResultSheetResponse>> {
    return this.http.get<ApiResponse<ClassResultSheetResponse>>(
      `${this.api}/results/class/${encodeURIComponent(classCode)}/exam/${examId}`
    );
  }

  getStudentReportCard(studentId: number, examId: number): Observable<ApiResponse<StudentReportCardResponse>> {
    return this.http.get<ApiResponse<StudentReportCardResponse>>(
      `${this.api}/results/student/${studentId}/exam/${examId}`
    );
  }
}
