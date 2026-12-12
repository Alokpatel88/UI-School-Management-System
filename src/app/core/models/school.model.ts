export interface SchoolResponse {
  id: number;
  schoolCode: string;
  name: string;
  board?: string;
  affiliationNo?: string;
  principalName?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  subscriptionPlan?: string;
  status: string;
  createdAt: string;
}

export interface OnboardSchoolRequest {
  schoolCode: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  adminUsername: string;
  adminEmail: string;
  adminPassword: string;
}

export interface UpdateSchoolRequest {
  name: string;
  board?: string;
  affiliationNo?: string;
  principalName?: string;
  email?: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  subscriptionPlan?: string;
}

export interface AcademicYearResponse {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface CreateAcademicYearRequest {
  name: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface NoticeResponse {
  id: number;
  title: string;
  content: string;
  targetAudience: string;
  attachmentUrl?: string;
  publishedAt: string;
}

export interface CreateNoticeRequest {
  title: string;
  content: string;
  targetAudience: string;
  attachmentUrl?: string;
}

export interface NoticeSummary {
  id: number;
  title: string;
  targetAudience: string;
  publishedAt: string;
}
