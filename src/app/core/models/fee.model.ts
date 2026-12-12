export interface FeeStructureResponse {
  id: number;
  academicYearId: number;
  classId: string;
  feeType: string;
  amount: number;
  frequency: string;
}

export interface CreateFeeStructureRequest {
  academicYearId: number;
  classId: string;
  feeType: string;
  amount: number;
  frequency: string;
}

export interface FeeLedgerResponse {
  id: number;
  studentId: number;
  feeStructureId: number;
  dueAmount: number;
  discountAmount?: number;
  lateFeeAmount?: number;
  netDueAmount?: number;
  paidAmount: number;
  remainingAmount: number;
  installmentNo?: number;
  discountReason?: string;
  status: string;
  dueDate: string;
}

export interface RecordPaymentRequest {
  ledgerId: number;
  amount: number;
  paymentMode: string;
  transactionRef?: string;
}

export interface PaymentResponse {
  id: number;
  ledgerId: number;
  studentId: number;
  amount: number;
  paymentMode: string;
  transactionRef?: string;
  reversal: boolean;
  reversedPaymentId?: number;
  paidAt: string;
}

export interface FeeReportResponse {
  totalDue: number;
  totalCollected: number;
  totalPending: number;
}

export interface ApplyDiscountRequest {
  discountAmount: number;
  reason: string;
}

export interface ApplyLateFeeRequest {
  lateFeeAmount: number;
}

export interface ReminderRuleRequest {
  ruleCode: string;
  offsetDays: number;
  channel: string;
  active?: boolean;
}

export interface ReminderRuleResponse {
  id: number;
  ruleCode: string;
  offsetDays: number;
  channel: string;
  active: boolean;
}

export interface DefaulterRow {
  ledgerId: number;
  studentId: number;
  admissionNo: string;
  studentName: string;
  classCode: string;
  netDueAmount: number;
  paidAmount: number;
  remainingAmount: number;
  dueDate: string;
  status: string;
}

export interface MonthlyCollectionPoint {
  month: number;
  collectedAmount: number;
  transactionCount: number;
}

export interface MonthlyCollectionReport {
  year: number;
  yearlyTotalCollected: number;
  months: MonthlyCollectionPoint[];
}
