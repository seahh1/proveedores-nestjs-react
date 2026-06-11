import { http } from './http';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  userId: string;
  message: string;
}

export interface VerifyOtpPayload {
  userId: string;
  code: string;
}

export interface VerifyOtpResponse {
  access_token: string;
  refresh_token: string;
  refresh_token_expires: string;
}

export function login(payload: LoginPayload) {
  return http.post<LoginResponse>('/auth/login', payload).then((res) => res.data);
}

export function verifyOtp(payload: VerifyOtpPayload) {
  return http.post<VerifyOtpResponse>('/auth/verify-otp', payload).then((res) => res.data);
}

export function logout() {
  return http.post<void>('/auth/logout');
}
