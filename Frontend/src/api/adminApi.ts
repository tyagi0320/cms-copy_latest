import axiosInstance from "./axios";
import type {
  AdminAuthor,
  AdminPost,
  AuditLog,
  AdminReport,
  ReportedContent,
  SoftDeletePostPayload,
  HardDeletePostPayload,
  SuspendUserPayload,
  DeleteUserPayload,
  DeleteCommentPayload,
  DismissReportPayload,
  ResolveReportPayload,
  AdminActionResponse,
  Template,
  Category,
  DashboardStats,
} from "../types/admin.types";

const BASE_PATH = "/admin";

export const adminApi = {
  // Authors
  getAuthors: () => axiosInstance.get<AdminAuthor[]>(`${BASE_PATH}/authors`),

  // Users
  getUsers: (params?: { role?: string }) =>
    axiosInstance.get<AdminAuthor[]>(`${BASE_PATH}/users`, { params }),

  // Posts
  getPosts: (params?: { status?: string; is_deleted?: boolean }) =>
    axiosInstance.get<AdminPost[]>(`${BASE_PATH}/posts`, { params }),

  softDeletePost: (postId: string, payload: SoftDeletePostPayload) =>
    axiosInstance.patch<{ message: string }>(
      `${BASE_PATH}/posts/${postId}/soft-delete`,
      null,
      { params: payload }
    ),

  hardDeletePost: (postId: string, payload: HardDeletePostPayload) =>
    axiosInstance.delete<{ message: string }>(`${BASE_PATH}/posts/${postId}/hard-delete`, {
      params: payload,
    }),

  restorePost: (postId: string) =>
    axiosInstance.patch<{ message: string }>(`${BASE_PATH}/posts/${postId}/restore`),

  // Audit Logs
  getAuditLogs: (params?: {
    action_filter?: string;
    violation_filter?: string;
    limit?: number;
    skip?: number;
  }) => axiosInstance.get<AuditLog[]>(`${BASE_PATH}/audit-logs`, { params }),

  // Reports
  getReports: (params?: { status?: string }) =>
    axiosInstance.get<AdminReport[]>(`${BASE_PATH}/reports`, { params }),

  dismissReport: (reportId: string, payload: DismissReportPayload) =>
    axiosInstance.put<{ message: string }>(
      `${BASE_PATH}/reports/${reportId}/dismiss`,
      payload
    ),

  resolveReport: (reportId: string, payload: ResolveReportPayload) =>
    axiosInstance.put<{ message: string }>(
      `${BASE_PATH}/reports/${reportId}/resolve`,
      payload
    ),

  getReportedContent: (targetType: string, targetId: string) =>
    axiosInstance.get<ReportedContent>(`${BASE_PATH}/reports/content/${targetType}/${targetId}`),

  // Comments
  deleteComment: (commentId: string, payload: DeleteCommentPayload) =>
    axiosInstance.delete<{ message: string }>(`${BASE_PATH}/comments/${commentId}`, {
      params: payload,
    }),

  // Users
  suspendUser: (userId: string, payload: SuspendUserPayload) =>
    axiosInstance.post<{ message: string }>(
      `${BASE_PATH}/users/${userId}/suspend`,
      null,
      { params: payload }
    ),

  unsuspendUser: (userId: string) =>
    axiosInstance.post<AdminActionResponse>(`${BASE_PATH}/users/${userId}/unsuspend`),

  deleteUser: (userId: string, payload: DeleteUserPayload) =>
    axiosInstance.delete<{ message: string }>(`${BASE_PATH}/users/${userId}`, {
      params: payload,
    }),

  // Templates (not under /admin base path)
  getTemplates: () => axiosInstance.get<Template[]>("/templates"),

  createTemplate: (payload: { name: string; schema: Record<string, unknown> }) =>
    axiosInstance.post<Template>("/templates", payload),

  deleteTemplate: (templateId: string) =>
    axiosInstance.delete<{ message: string }>(`/templates/${templateId}`),

  // Dashboard Stats
  getDashboardStats: () => axiosInstance.get<DashboardStats>(`${BASE_PATH}/stats`),
  getCategories: () => axiosInstance.get<Category[]>("/taxonomy/categories"),

  createCategory: (payload: { name: string }) =>
    axiosInstance.post<Category>("/taxonomy/categories", payload),

  deleteCategory: (categoryId: string) =>
    axiosInstance.delete<{ message: string }>(`/taxonomy/categories/${categoryId}`),
};
