export interface LoginRequest {
  nationalID: string;
  password: string;
}

export interface RegisterRequest {
  nationalID: string;
  displayName: string;
  email: string;
  userName: string;
  phoneNumber?: string;
  password: string;
  confirmPassword: string;
}

export interface AuthenticationUser {
  nationalID: string;
  displayName: string;
  roles: string[];
}

export type AuthenticationResponse = AuthenticationUser;

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface DeleteAccountRequest {
  password: string;
}

export interface VerifyEmailRequest {
  email: string;
  token: string;
}
