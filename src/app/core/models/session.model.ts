export interface SessionRequest {
  academicYearId?: number | null;
  classCode: string;
  section?: string;
  batchName?: string;
  subjectId?: number | null;
  teacherId: number;
  classroom?: string;
  sessionDate: string; // YYYY-MM-DD
  startTime: string;   // HH:mm
  endTime: string;     // HH:mm
  remarks?: string;
}

export interface RescheduleSessionRequest {
  newDate: string;
  newStartTime: string;
  newEndTime: string;
  newTeacherId?: number | null;
  newClassroom?: string;
  reason?: string;
}

export interface CancelSessionRequest {
  reason?: string;
}

export interface SessionResponse {
  id: number;
  academicYearId?: number;
  classCode: string;
  section?: string;
  batchName?: string;
  subjectId?: number;
  teacherId: number;
  classroom?: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  status: string;
  rescheduledFromId?: number;
  cancellationReason?: string;
  remarks?: string;
  createdAt: string;
}

export interface SessionAttendanceSummary {
  id: number;
  studentId: number;
  sessionId: number;
  classCode: string;
  section?: string;
  attendanceDate: string;
  status: string;
  remarks?: string;
}
