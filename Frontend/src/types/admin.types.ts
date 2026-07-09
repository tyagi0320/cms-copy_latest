export type ViolationType =
  | "NONE"
  | "ADULT_CONTENT"
  | "ABUSIVE_LANGUAGE"
  | "SPAM"
  | "MULTIPLE_VIOLATIONS"
  | "HATE_SPEECH"
  | "OTHER";

export type ReportStatus = "PENDING" | "RESOLVED" | "DISMISSED";

export type TargetType = "POST" | "COMMENT" | "USER";

export interface AdminAuthor {
  id: string;
  name: string | null;
  email: string;
  role: "admin" | "author";
  is_active: boolean;
  is_suspended: boolean;
  suspended_until: string | null;
  suspension_reason: string | null;
  created_at: string;
}

export interface AdminPost {
  id: string;
  title: string;
  content: Record<string, unknown>[];
  status: "draft" | "published";
  author_id: string;
  author: {
    id: string;
    email: string;
    profile: {
      name: string;
    } | null;
  } | null;
  template_id: string;
  categories: Array<{
    id: string;
    name: string;
  }>;
  tags: Array<{
    id: string;
    name: string;
  }>;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

export interface AuditLog {
  id: string;
  action: string;
  violation_type: ViolationType | null;
  target_type: TargetType;
  target_id: string | null;
  meta_data: Record<string, unknown> | null;
  created_at: string;
  user_id: string | null;
  target_author_id: string | null;
}

export interface AdminReport {
  id: string;
  reporter_id: string;
  reporter: {
    id: string;
    email: string;
    name: string | null;
  } | null;
  reported_user_id: string;
  reported_user: {
    id: string;
    email: string;
    name: string | null;
  } | null;
  target_type: TargetType;
  target_id: string;
  violation_type: ViolationType;
  details: string | null;
  status: ReportStatus;
  created_at: string;
}

export interface ReportedContent {
  type: "POST" | "COMMENT" | "USER";
  id: string;
  title?: string;
  content?: Record<string, unknown>[] | string;
  status?: string;
  author?: {
    id: string;
    email: string;
    name: string | null;
  } | null;
  categories?: Array<{ id: string; name: string }>;
  tags?: Array<{ id: string; name: string }>;
  is_deleted?: boolean;
  created_at: string;
  published_at?: string | null;
  post_id?: string;
  post_title?: string;
  email?: string;
  name?: string | null;
  role?: string;
  is_active?: boolean;
  is_suspended?: boolean;
  suspended_until?: string | null;
}

export interface SoftDeletePostPayload {
  reason: string;
  violation_type: ViolationType;
  report_id?: string;
}

export interface HardDeletePostPayload {
  reason: string;
  violation_type: ViolationType;
}

export interface SuspendUserPayload {
  reason: string;
  violation_type: ViolationType;
  hours?: number;
}

export interface DeleteUserPayload {
  reason: string;
  violation_type: ViolationType;
}

export interface DeleteCommentPayload {
  reason: string;
  violation_type: ViolationType;
  report_id?: string;
}

export interface DismissReportPayload {
  reason: string;
}

export interface ResolveReportPayload {
  reason: string;
}

export interface AdminActionResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export interface DashboardStats {
  totalAdmins: number;
  totalAuthors: number;
  totalPosts: number;
  activePosts: number;
  pendingReports: number;
  totalAuditLogs: number;
}

export interface Template {
  id: string;
  name: string;
  schema: Record<string, unknown>;
}

export interface TemplateLimits {
  max_sections: number;
  max_columns_per_section: number;
  max_blocks_per_column: number;
}

export interface Category {
  id: string;
  name: string;
}

export interface Tag {
  id: string;
  name: string;
}

export const VIOLATION_TYPE_OPTIONS: Array<{
  value: ViolationType;
  label: string;
}> = [
  { value: "NONE", label: "None" },
  { value: "ADULT_CONTENT", label: "Adult Content" },
  { value: "ABUSIVE_LANGUAGE", label: "Abusive Language" },
  { value: "SPAM", label: "Spam" },
  { value: "MULTIPLE_VIOLATIONS", label: "Multiple Violations" },
  { value: "HATE_SPEECH", label: "Hate Speech" },
  { value: "OTHER", label: "Other" },
];

export const REPORT_STATUS_OPTIONS: Array<{
  value: ReportStatus;
  label: string;
}> = [
  { value: "PENDING", label: "Pending" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
];

export const TARGET_TYPE_OPTIONS: Array<{
  value: TargetType;
  label: string;
}> = [
  { value: "POST", label: "Post" },
  { value: "COMMENT", label: "Comment" },
  { value: "USER", label: "User" },
];

export const ACTION_TYPE_OPTIONS: Array<{
  value: string;
  label: string;
}> = [
  { value: "POST_SOFT_DELETED", label: "Soft Delete Post" },
  { value: "POST_HARD_DELETED", label: "Hard Delete Post" },
  { value: "COMMENT_DELETED", label: "Delete Comment" },
  { value: "USER_SUSPENDED", label: "Suspend User" },
  { value: "USER_DELETED", label: "Delete User" },
  { value: "REPORT_DISMISSED", label: "Dismiss Report" },
  { value: "REPORT_RESOLVED", label: "Resolve Report" },
];
