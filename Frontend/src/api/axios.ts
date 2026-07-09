import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { tokenService } from "../services/tokenService";

const axiosInstance = axios.create({
  baseURL: `${import.meta.env.VITE_BASE_URL}/api/v1`,
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
      return;
    }
    if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Injects RAM-saved token
axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenService.getAccessToken();

  // Don't append stale headers if hitting auth initialization routes
  const isAuthRoute = config.url?.includes("/auth/login") || config.url?.includes("/auth/refresh");

  if (token && !isAuthRoute) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response Interceptor: Safe In-Memory Token Automatic Interception
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const url = originalRequest?.url ?? "";
    const isSilentAuthFailure =
      url.includes("/auth/refresh") ||
      (error.code === "ECONNABORTED" && url.includes("/auth/"));

    if (!isSilentAuthFailure) {
      console.error("AXIOS FULL ERROR", error);
    }

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh")
    ) {
      console.log("401 DETECTED - REFRESH FLOW STARTING");

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(axiosInstance(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Safe cross-domain refresh call relying on secure HttpOnly cookies
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL}/api/v1/auth/refresh`,
          {},
          { withCredentials: true },
        );

        const newToken = response.data.access_token;
        console.log("TOKEN REFRESH SUCCESS");

        // Save safely into RAM
        tokenService.setAccessToken(newToken);
        processQueue(null, newToken);

        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        console.error("TOKEN REFRESH FAILED", refreshError);
        processQueue(refreshError);
        
        tokenService.clearTokens();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
