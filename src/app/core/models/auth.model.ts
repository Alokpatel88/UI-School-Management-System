export type PlatformType = 'WEB' | 'ANDROID' | 'IOS';
export type UserRole =
  | 'SUPER_ADMIN'
  | 'PRINCIPAL'
  | 'SCHOOL_ADMIN'
  | 'TEACHER'
  | 'ACCOUNTANT'
  | 'STUDENT'
  | 'PARENT';

export interface LoginRequest {
  email: string;
  password: string;
  deviceId: string;
  platform: PlatformType;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInMs: number;
  userId: number;
  email: string;
  role: UserRole;
  schoolCode: string;
}

export interface UserResponse {
  id: number;
  schoolCode: string;
  username: string;
  email: string;
  role: UserRole;
  enabled: boolean;
  locked: boolean;
  createdAt: string;
}

export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'SUPER_ADMIN'>;
}

export interface UpdateUserRequest {
  username: string;
  role: Exclude<UserRole, 'SUPER_ADMIN'>;
  enabled: boolean;
  locked: boolean;
}
