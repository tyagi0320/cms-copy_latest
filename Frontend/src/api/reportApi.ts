import axiosInstance from "./axios";
import type { UserReportStatusResponse, CreateReportPayload, ReportResponse } from "../types/report.types";

export const reportApi = {
  createReport(payload: CreateReportPayload) {
    const formData = new URLSearchParams();
    formData.append("target_type", payload.target_type);
    formData.append("target_id", payload.target_id);
    formData.append("reported_user_id", payload.reported_user_id);
    formData.append("violation_type", payload.violation_type);
    
    if (payload.details) {
      formData.append("details", payload.details);
    }

    // Must include trailing slash for the root path of the prefix router
    return axiosInstance.post<ReportResponse>("/report/", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
  },

  getMyReports(skip = 0, limit = 20) {
    // Path maps directly to your @router.get("/report-status")
    return axiosInstance.get<UserReportStatusResponse[]>(
      `/report/report-status?skip=${skip}&limit=${limit}`
    );
  },
};
