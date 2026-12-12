export interface TemplateRequest {
  templateCode: string;
  channel: string;
  language?: string;
  subject?: string;
  bodyTemplate: string;
  active?: boolean;
}

export interface TemplateResponse {
  id: number;
  templateCode: string;
  channel: string;
  language: string;
  subject?: string;
  bodyTemplate: string;
  active: boolean;
}

export interface ManualSendRequest {
  studentId?: number | null;
  recipient: string;
  channel: string;
  notificationType: string;
  subject?: string;
  messageBody: string;
}

export interface NotificationLogResponse {
  id: number;
  dedupKey: string;
  studentId?: number;
  recipient: string;
  channel: string;
  notificationType: string;
  subject?: string;
  messageBody: string;
  status: string;
  providerResponse?: string;
  retryCount: number;
  sentAt?: string;
  createdAt: string;
}

export interface NotificationStatsResponse {
  totalSent: number;
  totalFailed: number;
  totalSkippedUnconfigured: number;
  totalPending: number;
}
