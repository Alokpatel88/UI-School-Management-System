export type ExamType = 'CLASS_TEST' | 'UNIT_TEST' | 'QUARTERLY' | 'HALF_YEARLY' | 'PRE_BOARD' | 'YEARLY';

export interface SubjectRequest {
  classCode: string;
  subjectCode: string;
  name: string;
  subjectType?: string;
  maxMarks: number;
  passingMarks: number;
}

export interface SubjectResponse {
  id: number;
  classCode: string;
  subjectCode: string;
  name: string;
  subjectType: string;
  maxMarks: number;
  passingMarks: number;
  defaultSubject: boolean;
  active: boolean;
}

export interface ExamRequest {
  academicYearId: number;
  classCode: string;
  name: string;
  examType: ExamType;
  startDate?: string;
  endDate?: string;
  status?: string;
  remarks?: string;
}

export interface ExamResponse {
  id: number;
  academicYearId: number;
  classCode: string;
  name: string;
  examType: ExamType;
  startDate?: string;
  endDate?: string;
  status: string;
  remarks?: string;
}

export interface StudentMarkEntry {
  studentId: number;
  marksObtained: number;
  absent: boolean;
  remarks?: string;
}

export interface BulkMarksRequest {
  examId: number;
  subjectId: number;
  maxMarks?: number;
  entries: StudentMarkEntry[];
}

export interface MarkResponse {
  id: number;
  examId: number;
  studentId: number;
  subjectId: number;
  subjectName: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  absent: boolean;
  passed: boolean;
  grade: string;
  remarks?: string;
}

export interface StudentReportCardResponse {
  studentId: number;
  admissionNo: string;
  studentName: string;
  classCode: string;
  section?: string;
  exam: ExamResponse;
  subjects: MarkResponse[];
  totalObtained: number;
  totalMaxMarks: number;
  overallPercentage: number;
  overallGrade: string;
  resultStatus: string;
  classRank?: number;
}

export interface ClassResultRow {
  rank: number;
  studentId: number;
  admissionNo: string;
  studentName: string;
  totalObtained: number;
  totalMaxMarks: number;
  percentage: number;
  grade: string;
  resultStatus: string;
}

export interface ClassResultSheetResponse {
  classCode: string;
  exam: ExamResponse;
  totalStudentsEvaluated: number;
  passedCount: number;
  failedCount: number;
  classAveragePercentage: number;
  highestPercentage: number;
  meritList: ClassResultRow[];
}
