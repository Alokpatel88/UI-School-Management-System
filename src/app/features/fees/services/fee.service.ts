import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse, PageResponse } from '@core/models/api-response.model';
import {
  ApplyDiscountRequest,
  ApplyLateFeeRequest,
  CreateFeeStructureRequest,
  DefaulterRow,
  FeeLedgerResponse,
  FeeReportResponse,
  FeeStructureResponse,
  MonthlyCollectionReport,
  PaymentResponse,
  RecordPaymentRequest,
  ReminderRuleRequest,
  ReminderRuleResponse,
} from '@core/models/fee.model';

@Injectable({ providedIn: 'root' })
export class FeeService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiBaseUrl;

  listFeeStructures(classId?: string): Observable<ApiResponse<FeeStructureResponse[]>> {
    let params = new HttpParams();
    if (classId) params = params.set('classId', classId);
    return this.http.get<ApiResponse<FeeStructureResponse[]>>(`${this.api}/fee-structures`, { params });
  }

  createFeeStructure(payload: CreateFeeStructureRequest): Observable<ApiResponse<FeeStructureResponse>> {
    return this.http.post<ApiResponse<FeeStructureResponse>>(`${this.api}/fee-structures`, payload);
  }

  updateFeeStructure(id: number, payload: CreateFeeStructureRequest): Observable<ApiResponse<FeeStructureResponse>> {
    return this.http.put<ApiResponse<FeeStructureResponse>>(`${this.api}/fee-structures/${id}`, payload);
  }

  deleteFeeStructure(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/fee-structures/${id}`);
  }

  listLedgersByStatus(status = 'PENDING', page = 0, size = 30): Observable<ApiResponse<PageResponse<FeeLedgerResponse>>> {
    const params = new HttpParams().set('status', status).set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<FeeLedgerResponse>>>(`${this.api}/fee-ledgers`, { params });
  }

  getStudentLedgers(studentId: number): Observable<ApiResponse<FeeLedgerResponse[]>> {
    return this.http.get<ApiResponse<FeeLedgerResponse[]>>(`${this.api}/fee-ledgers/student/${studentId}`);
  }

  applyDiscount(ledgerId: number, payload: ApplyDiscountRequest): Observable<ApiResponse<FeeLedgerResponse>> {
    return this.http.patch<ApiResponse<FeeLedgerResponse>>(`${this.api}/fee-ledgers/${ledgerId}/discount`, payload);
  }

  applyLateFee(ledgerId: number, payload: ApplyLateFeeRequest): Observable<ApiResponse<FeeLedgerResponse>> {
    return this.http.patch<ApiResponse<FeeLedgerResponse>>(`${this.api}/fee-ledgers/${ledgerId}/late-fee`, payload);
  }

  getStudentPayments(studentId: number, page = 0, size = 20): Observable<ApiResponse<PageResponse<PaymentResponse>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<PaymentResponse>>>(`${this.api}/payments/student/${studentId}`, { params });
  }

  recordPayment(idempotencyKey: string, payload: RecordPaymentRequest): Observable<ApiResponse<PaymentResponse>> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<ApiResponse<PaymentResponse>>(`${this.api}/payments`, payload, { headers });
  }

  reversePayment(paymentId: number): Observable<ApiResponse<PaymentResponse>> {
    return this.http.post<ApiResponse<PaymentResponse>>(`${this.api}/payments/${paymentId}/reverse`, {});
  }

  downloadReceiptPdf(paymentId: number): Observable<Blob> {
    return this.http.get(`${this.api}/payments/${paymentId}/receipt`, { responseType: 'blob' });
  }

  getSummaryReport(): Observable<ApiResponse<FeeReportResponse>> {
    return this.http.get<ApiResponse<FeeReportResponse>>(`${this.api}/fee-reports/summary`);
  }

  getDefaulters(): Observable<ApiResponse<DefaulterRow[]>> {
    return this.http.get<ApiResponse<DefaulterRow[]>>(`${this.api}/fee-reports/defaulters`);
  }

  getMonthlyCollection(year?: number): Observable<ApiResponse<MonthlyCollectionReport>> {
    let params = new HttpParams();
    if (year) params = params.set('year', year);
    return this.http.get<ApiResponse<MonthlyCollectionReport>>(`${this.api}/fee-reports/monthly`, { params });
  }

  listReminderRules(): Observable<ApiResponse<ReminderRuleResponse[]>> {
    return this.http.get<ApiResponse<ReminderRuleResponse[]>>(`${this.api}/fee-reminders/rules`);
  }

  createReminderRule(payload: ReminderRuleRequest): Observable<ApiResponse<ReminderRuleResponse>> {
    return this.http.post<ApiResponse<ReminderRuleResponse>>(`${this.api}/fee-reminders/rules`, payload);
  }

  deleteReminderRule(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/fee-reminders/rules/${id}`);
  }

  runRemindersNow(): Observable<ApiResponse<number>> {
    return this.http.post<ApiResponse<number>>(`${this.api}/fee-reminders/run-now`, {});
  }
}
