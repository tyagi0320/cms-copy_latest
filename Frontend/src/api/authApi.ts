import axiosInstance from "./axios";
import type {
  ForgotPasswordRequest,
  GoogleAuthRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  VerifyOtpRequest,
} from "../types/auth.types";

export const authApi = {
  register(data: RegisterRequest) {
    return axiosInstance.post("/auth/register", data);
  },

  verifyOtp(data: VerifyOtpRequest) {
    return axiosInstance.post("/auth/verify-otp", data);
  },

  resendOtp(email: string) {
    return axiosInstance.post("/auth/resend-otp", { email });
  },

  login(data: LoginRequest) {
    return axiosInstance.post("/auth/login", data);
  },

  googleLogin(data: GoogleAuthRequest) {
    return axiosInstance.post("/auth/google", data);
  },

  refresh() {
    return axiosInstance.post("/auth/refresh");
  },

  logout() {
    return axiosInstance.post("/auth/logout");
  },

  forgotPassword(data: ForgotPasswordRequest) {
    return axiosInstance.post("/auth/forgot-password", data);
  },

  resetPassword(data: ResetPasswordRequest) {
    return axiosInstance.post("/auth/reset-password", data);
  },

  getMe() {
    return axiosInstance.get("/auth/me");
  },
};