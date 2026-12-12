import { NoticeSummary } from './school.model';

export interface StudentResponse {
  id: number;
  admissionNo: string;
  rollNumber?: string;
  firstName: string;
  lastName?: string;
  fullName?: string;
  gender?: string;
  dateOfBirth?: string;
  bloodGroup?: string;
  category?: string;
  aadhaarLast4?: string;
  classId: string;
  section?: string;
  batchName?: string;
  hasPhoto?: boolean;
  photoUrl?: string;
  fatherName?: string;
  motherName?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  emergencyContact?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  admissionDate?: string;
  leavingDate?: string;
  leavingReason?: string;
  tcNumber?: string;
  userId?: number;
  status: string;
  totalFeeDue: number;
  createdAt: string;
}

export interface CreateStudentRequest {
  admissionNo: string;
  firstName: string;
  lastName?: string;
  classId: string;
  section?: string;
  batchName?: string;
  rollNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  bloodGroup?: string;
  fatherName?: string;
  motherName?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  address?: string;
  academicYearId?: number | null;
  studentLoginEmail?: string;
  studentLoginPassword?: string;
}

export interface UpdateStudentRequest {
  firstName: string;
  lastName?: string;
  classId: string;
  section?: string;
  batchName?: string;
  rollNumber?: string;
  gender?: string;
  dateOfBirth?: string;
  bloodGroup?: string;
  fatherName?: string;
  motherName?: string;
  parentName?: string;
  parentPhone?: string;
  parentEmail?: string;
  address?: string;
  status: string;
}

export interface DeactivateStudentRequest {
  leavingDate?: string;
  leavingReason?: string;
  tcNumber?: string;
  status?: string;
}

export interface StudentOverviewResponse {
  student: StudentResponse;
  totalFeeDue: number;
  recentNotices: NoticeSummary[];
}

export interface ContactRequest {
  relation: string;
  name: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  primaryContact: boolean;
  whatsappConsent?: boolean;
  smsConsent?: boolean;
  emailConsent?: boolean;
}

export interface ContactResponse {
  id: number;
  studentId: number;
  relation: string;
  name: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  primaryContact: boolean;
  whatsappConsent: boolean;
  smsConsent: boolean;
  emailConsent: boolean;
}

export interface DocumentResponse {
  id: number;
  studentId: number;
  docType: string;
  title: string;
  fileName: string;
  contentType: string;
  fileSize: number;
  downloadUrl: string;
  uploadedAt: string;
}

export interface ActivityResponse {
  id: number;
  studentId: number;
  actionType: string;
  description: string;
  performedBy?: string;
  createdAt: string;
}

export interface SchoolClassRequest {
  classCode: string;
  displayName: string;
  section?: string;
  classTeacherId?: number | null;
  roomNumber?: string;
  maxCapacity?: number;
  academicYearId?: number | null;
}

export interface SchoolClassResponse {
  id: number;
  classCode: string;
  displayName: string;
  section: string;
  classTeacherId?: number;
  roomNumber?: string;
  maxCapacity: number;
  academicYearId?: number;
  active: boolean;
  activeStudentCount: number;
  studentsEndpoint: string;
}

export interface StudentMarkItem {
  studentId: number;
  status: string;
  remarks?: string;
}

export interface BulkAttendanceRequest {
  classCode: string;
  section?: string;
  attendanceDate: string;
  sessionId?: number | null;
  records: StudentMarkItem[];
}

export interface AttendanceResponse {
  id: number;
  studentId: number;
  sessionId?: number;
  classCode: string;
  section?: string;
  attendanceDate: string;
  status: string;
  remarks?: string;
}

export interface AttendanceSummaryResponse {
  studentId: number;
  fromDate: string;
  toDate: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  leaveDays: number;
  attendancePercentage: number;
}

export interface StudentMonthlyRow {
  studentId: number;
  admissionNo: string;
  studentName: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  leaveDays: number;
  attendancePercentage: number;
  lowAttendanceAlert: boolean;
}

export interface ClassMonthlyAttendanceReport {
  classCode: string;
  month: number;
  year: number;
  thresholdPercentage: number;
  classAveragePercentage: number;
  lowAttendanceCount: number;
  students: StudentMonthlyRow[];
}

export interface LowAttendanceAlertResponse {
  studentId: number;
  admissionNo: string;
  studentName: string;
  classCode: string;
  section?: string;
  totalDays: number;
  presentDays: number;
  attendancePercentage: number;
  thresholdPercentage: number;
}
