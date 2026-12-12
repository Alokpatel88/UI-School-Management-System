export interface CreateTeacherRequest {
  employeeCode: string;
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string;
  gender?: string;
  qualification?: string;
  designation?: string;
  department?: string;
  specialization?: string;
  joiningDate?: string;
  baseSalary: number;
  bankAccountNo?: string;
  ifscCode?: string;
  panNumber?: string;
  address?: string;
  createLogin: boolean;
  loginPassword?: string;
  loginRole?: string;
}

export interface UpdateTeacherRequest {
  firstName: string;
  lastName?: string;
  phone?: string;
  qualification?: string;
  designation?: string;
  department?: string;
  specialization?: string;
  baseSalary: number;
  bankAccountNo?: string;
  ifscCode?: string;
  panNumber?: string;
  address?: string;
  status?: string;
}

export interface TeacherResponse {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName?: string;
  fullName: string;
  email: string;
  phone?: string;
  qualification?: string;
  designation: string;
  department?: string;
  specialization?: string;
  joiningDate: string;
  leavingDate?: string;
  baseSalary: number;
  bankAccountNo?: string;
  ifscCode?: string;
  status: string;
  userId?: number;
  createdAt: string;
}

export interface UpsertSalaryRequest {
  teacherId: number;
  salaryMonth: number;
  salaryYear: number;
  basicSalary: number;
  allowances: number;
  bonus: number;
  deductions: number;
  remarks?: string;
}

export interface MarkSalaryPaidRequest {
  paymentMode: string;
  transactionRef?: string;
  remarks?: string;
}

export interface SalaryResponse {
  id: number;
  teacherId: number;
  teacherName: string;
  employeeCode: string;
  salaryMonth: number;
  salaryYear: number;
  basicSalary: number;
  allowances: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  status: string;
  paymentMode?: string;
  transactionRef?: string;
  paidAt?: string;
  remarks?: string;
}

export interface PayrollSummaryResponse {
  salaryMonth: number;
  salaryYear: number;
  totalRecords: number;
  paidCount: number;
  pendingCount: number;
  totalPayrollAmount: number;
  totalPaidAmount: number;
  totalPendingAmount: number;
}
