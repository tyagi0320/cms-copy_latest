export type ReportTargetType = "POST" | "COMMENT" | "USER";

export type ViolationType =
  | "NONE"
  | "ADULT_CONTENT"
  | "ABUSIVE_LANGUAGE"
  | "SPAM"
  | "MULTIPLE_VIOLATIONS"
  | "HATE_SPEECH"
  | "OTHER";

export type ReportStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface CreateReportPayload {
  target_type: ReportTargetType;
  target_id: string; 
  reported_user_id: string; 
  violation_type: ViolationType;
  details?: string | null; 
}

export interface ReportResponse {
  id: string;
  reporter_id: string;
  reported_user_id: string;
  target_type: ReportTargetType;
  target_id: string;
  violation_type: ViolationType;
  details: string | null;
  status: ReportStatus;
  created_at: string;
}

export interface UserReportStatusResponse {
  id: string;
  target_type: ReportTargetType;
  target_id: string;
  violation_type: ViolationType;
  status: ReportStatus;
  created_at: string;
}
