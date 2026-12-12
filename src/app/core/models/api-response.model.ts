export interface ApiResponse<T> {
  success: boolean;
  message: string;
  errorCode?: string;
  data: T;
  traceId?: string;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

/** Matches backend GET /api/v1/public/app-config */
export interface AppConfigResponse {
  minAndroidVersion: string;
  minIosVersion: string;
  maintenanceMode: boolean;
}
