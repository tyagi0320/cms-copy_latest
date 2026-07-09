import { reportApi } from "../api/reportApi";
import type { CreateReportPayload, UserReportStatusResponse } from "../types/report.types";

export const reportService = {
  async createReport(payload: CreateReportPayload): Promise<void> {
    await reportApi.createReport(payload);
  },

  async getMyReports(): Promise<UserReportStatusResponse[]> {
    const response = await reportApi.getMyReports();
    return response.data;
  },
};
