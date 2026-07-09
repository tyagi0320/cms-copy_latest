import { adminApi } from "../api/adminApi";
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
  DashboardStats,
  Template,
  Category,
} from "../types/admin.types";
import type { ApiResponse } from "../types/cms.types";

// Helper to unwrap ApiResponse or return raw data
function unwrapResponse<T>(response: { data: ApiResponse<T> | T }): T {
  const data = response.data as any;
  if (data && typeof data === "object" && "data" in data && "success" in data) {
    return data.data;
  }
  return data;
}

export const adminService = {
  async getAuthors(): Promise<AdminAuthor[]> {
    const response = await adminApi.getAuthors();
    return unwrapResponse(response);
  },

  async getUsers(params?: { role?: string }): Promise<AdminAuthor[]> {
    const response = await adminApi.getUsers(params);
    return unwrapResponse(response);
  },

  async getPosts(params?: { status?: string; is_deleted?: boolean }): Promise<AdminPost[]> {
    const response = await adminApi.getPosts(params);
    return unwrapResponse(response);
  },

  async softDeletePost(postId: string, payload: SoftDeletePostPayload): Promise<string> {
    const response = await adminApi.softDeletePost(postId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async hardDeletePost(postId: string, payload: HardDeletePostPayload): Promise<string> {
    const response = await adminApi.hardDeletePost(postId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async restorePost(postId: string): Promise<string> {
    const response = await adminApi.restorePost(postId);
    return unwrapResponse(response)?.message || "Restored";
  },

  async getAuditLogs(params?: {
    action_filter?: string;
    violation_filter?: string;
    limit?: number;
    skip?: number;
  }): Promise<AuditLog[]> {
    const response = await adminApi.getAuditLogs(params);
    return unwrapResponse(response);
  },

  async getReports(params?: { status?: string }): Promise<AdminReport[]> {
    const response = await adminApi.getReports(params);
    return unwrapResponse(response);
  },

  async dismissReport(reportId: string, payload: DismissReportPayload): Promise<string> {
    const response = await adminApi.dismissReport(reportId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async resolveReport(reportId: string, payload: ResolveReportPayload): Promise<string> {
    const response = await adminApi.resolveReport(reportId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async getReportedContent(targetType: string, targetId: string): Promise<ReportedContent> {
    const response = await adminApi.getReportedContent(targetType, targetId);
    return unwrapResponse(response);
  },

  async deleteComment(commentId: string, payload: DeleteCommentPayload): Promise<string> {
    const response = await adminApi.deleteComment(commentId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async suspendUser(userId: string, payload: SuspendUserPayload): Promise<string> {
    const response = await adminApi.suspendUser(userId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  async unsuspendUser(userId: string): Promise<string> {
    const response = await adminApi.unsuspendUser(userId);
    return unwrapResponse(response)?.message || "User unsuspended successfully";
  },

  async deleteUser(userId: string, payload: DeleteUserPayload): Promise<string> {
    const response = await adminApi.deleteUser(userId, payload);
    return unwrapResponse(response)?.message || "Done";
  },

  // Templates
  async getTemplates(): Promise<Template[]> {
    const response = await adminApi.getTemplates();
    return unwrapResponse(response);
  },

  async createTemplate(name: string, schema: Record<string, unknown>): Promise<Template> {
    const response = await adminApi.createTemplate({ name, schema });
    return unwrapResponse(response);
  },

  async deleteTemplate(templateId: string): Promise<string> {
    const response = await adminApi.deleteTemplate(templateId);
    return unwrapResponse(response)?.message || "Deleted";
  },

  // Categories
  async getCategories(): Promise<Category[]> {
    const response = await adminApi.getCategories();
    return unwrapResponse(response);
  },

  async createCategory(name: string): Promise<Category> {
    const response = await adminApi.createCategory({ name });
    return unwrapResponse(response);
  },

  async deleteCategory(categoryId: string): Promise<string> {
    const response = await adminApi.deleteCategory(categoryId);
    return unwrapResponse(response)?.message || "Deleted";
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const response = await adminApi.getDashboardStats();
    return unwrapResponse(response);
  },
};
