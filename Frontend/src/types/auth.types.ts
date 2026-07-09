export type UserRole = "admin" | "author";

export interface Profile {
  name: string;
  avatar_id: string;
  avatar_url: string | null;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  profile: Profile | null;
}

export interface LoginRequest {
  email: string;
  password: string;
  captchaToken: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: "author";
  captcha_token: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  new_password: string;
}

export interface GoogleAuthRequest {
  token_str: string;
}

export interface LoginResponse {
  success: boolean;
  access_token: string;
}

export interface RefreshResponse {
  success: boolean;
  access_token: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
}

export interface AuthContextType extends AuthState {
login: (
  email: string,
  password: string,
  captchaToken: string
) => Promise<User>;

loginWithGoogle: (
  token: string
) => Promise<User>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}