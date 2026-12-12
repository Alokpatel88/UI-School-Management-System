export interface RecentTransactionRow {
  paymentId: number;
  studentId: number;
  amount: number;
  paymentMode: string;
  transactionRef: string;
  paidAt: string;
}

export interface RecentNotificationRow {
  id: number;
  channel: string;
  notificationType: string;
  recipient: string;
  status: string;
  createdAt: string;
}

export interface AttendanceTrendPoint {
  month: string;
  presentCount: number;
  absentCount: number;
  attendancePercentage: number;
}

export interface DashboardAlert {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  category: string;
  message: string;
}

export interface DashboardAnalyticsResponse {
  totalStudents: number;
  activeStudents: number;
  totalTeachers: number;
  totalClasses: number;
  sessionsToday: number;
  todayPresent: number;
  todayAbsent: number;
  totalFeeDue: number;
  totalFeeCollected: number;
  totalFeePending: number;
  overdueLedgersCount: number;
  recentTransactions: RecentTransactionRow[];
  recentNotifications: RecentNotificationRow[];
  monthlyAttendanceTrend: AttendanceTrendPoint[];
  alerts: DashboardAlert[];
  fromDate: string;
  toDate: string;
  classCodeFilter?: string;
}
