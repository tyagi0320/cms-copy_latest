
import { authApi } from "../api/authApi";
import { tokenService } from "./tokenService";
import { type User } from "../types/auth.types";

export const authService = {
  async login(email: string, password: string, captchaToken: string): Promise<User> {
    const response = await authApi.login({
      email,
      password,
      captchaToken
    });

    console.log("LOGIN RESPONSE", response.data);

    // Save token safely to RAM
    tokenService.setAccessToken(response.data.access_token);

    const me = await authApi.getMe();
    console.log("ME RESPONSE", me.data);

    return me.data;
  },

  async loginWithGoogle(token: string): Promise<User> {
    const response = await authApi.googleLogin({
      token_str: token,
    });

    // Save token safely to RAM
    tokenService.setAccessToken(response.data.access_token);

    const me = await authApi.getMe();
    return me.data;
  },

  // Simply fetches the profile directly assuming AuthContext already verified/refreshed the token.
  async restoreSession(): Promise<User | null> {
    try {
      const me = await authApi.getMe();
      return me.data;
    } catch {
      tokenService.clearTokens();
      return null;
    }
  },

  async logout(): Promise<void> {
    try {
      await authApi.logout();
    } finally {
      tokenService.clearTokens();
    }
  },
};
