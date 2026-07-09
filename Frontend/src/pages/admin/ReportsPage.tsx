import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  CardContent,
  Chip,
  Button,
  useTheme,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Skeleton,
  Divider,
  Grid,
  IconButton,
  Collapse,
  Paper,
} from "@mui/material";
import {
  Flag,
  Article,
  Comment,
  Person,
  CheckCircle,
  Cancel,
  Warning,
  Schedule,
  ExpandMore,
  ExpandLess,
  Visibility,
  Email,
} from "@mui/icons-material";
import PageHeader from "../../components/ui/PageHeader";
import AdminCard from "../../components/ui/AdminCard";
import EmptyState from "../../components/ui/EmptyState";
import { adminService } from "../../services/adminService";
import type { AdminReport, ReportedContent } from "../../types/admin.types";

export default function ReportsPage() {
  const theme = useTheme();
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(
    null,
  );
  const [actionType, setActionType] = useState<"dismiss" | "resolve">(
    "dismiss",
  );
  const [reason, setReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [expandedReports, setExpandedReports] = useState<Set<string>>(
    new Set(),
  );
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);
  const [reportedContent, setReportedContent] =
    useState<ReportedContent | null>(null);

  const loadReports = useCallback(async () => {
    try {
      const data = await adminService.getReports();
      setReports(data);
    } catch (error) {
      console.error("Failed to load reports:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleActionClick = (
    report: AdminReport,
    type: "dismiss" | "resolve",
  ) => {
    setSelectedReport(report);
    setActionType(type);
    setActionDialogOpen(true);
  };

  const handleActionConfirm = async () => {
    if (!selectedReport) return;
    setActionLoading(true);
    try {
      if (actionType === "dismiss") {
        await adminService.dismissReport(selectedReport.id, { reason });
      } else {
        await adminService.resolveReport(selectedReport.id, { reason });
      }
      setActionDialogOpen(false);
      setReason("");
      loadReports();
    } catch (error) {
      console.error("Failed to process report:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const toggleReportExpand = (reportId: string) => {
    setExpandedReports((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reportId)) {
        newSet.delete(reportId);
      } else {
        newSet.add(reportId);
      }
      return newSet;
    });
  };

  const handleViewContent = async (report: AdminReport) => {
    setContentLoading(true);
    setContentDialogOpen(true);
    try {
      const content = await adminService.getReportedContent(
        report.target_type,
        report.target_id,
      );
      setReportedContent(content);
    } catch (error) {
      console.error("Failed to load reported content:", error);
      setReportedContent(null);
    } finally {
      setContentLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "warning";
      case "RESOLVED":
        return "success";
      case "DISMISSED":
        return "default";
      default:
        return "default";
    }
  };

  const getViolationLabel = (type: string) => {
    const map: Record<string, string> = {
      NONE: "None",
      ADULT_CONTENT: "Adult Content",
      ABUSIVE_LANGUAGE: "Abusive Language",
      SPAM: "Spam",
      MULTIPLE_VIOLATIONS: "Multiple Violations",
      HATE_SPEECH: "Hate Speech",
      OTHER: "Other",
    };
    return map[type] ?? type.replace(/_/g, " ");
  };

  const getViolationColor = (type: string) => {
    switch (type) {
      case "ADULT_CONTENT":
        return "error";
      case "ABUSIVE_LANGUAGE":
        return "warning";
      case "HATE_SPEECH":
        return "error";
      case "SPAM":
        return "info";
      case "MULTIPLE_VIOLATIONS":
        return "error";
      default:
        return "default";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Schedule sx={{ fontSize: 14 }} />;
      case "RESOLVED":
        return <CheckCircle sx={{ fontSize: 14 }} />;
      case "DISMISSED":
        return <Cancel sx={{ fontSize: 14 }} />;
      default:
        return <Warning sx={{ fontSize: 14 }} />;
    }
  };

  const getTargetIcon = (type: string) => {
    switch (type) {
      case "POST":
        return Article;
      case "COMMENT":
        return Comment;
      case "USER":
        return Person;
      default:
        return Flag;
    }
  };

  return (
    <Box>
      <PageHeader
        title="Reports Management"
        subtitle={`${reports.length} reports`}
        description="Review user-submitted reports on posts, comments, and profiles. Dismiss false positives or resolve valid violations."
      />

      {loading ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={140}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No reports found"
          description="All reports have been processed. New reports will appear here when users flag content."
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {reports.map((report) => {
            const TargetIcon = getTargetIcon(report.target_type);
            const isExpanded = expandedReports.has(report.id);
            return (
              <AdminCard
                key={report.id}
                accent={
                  report.status === "PENDING"
                    ? "#f59e0b"
                    : report.status === "RESOLVED"
                      ? "#10b981"
                      : theme.palette.text.secondary
                }
              >
                <CardContent sx={{ p: 2.5, pt: 3 }}>
                  <Box
                    sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}
                  >
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: alpha("#f59e0b", 0.1),
                        color: "warning.main",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <TargetIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          mb: 0.5,
                        }}
                      >
                        <Typography
                          variant="subtitle2"
                          sx={{ fontWeight: 600 }}
                        >
                          {report.target_type}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.75,
                          mb: 0.5,
                          flexWrap: "wrap",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                          }}
                        >
                          Status:
                        </Typography>
                        <Chip
                          size="small"
                          icon={getStatusIcon(report.status)}
                          label={report.status}
                          color={getStatusColor(report.status)}
                          sx={{
                            height: 22,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                          }}
                        />
                        <Box component="span" sx={{ width: 8 }} />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.7rem",
                            textTransform: "uppercase",
                            letterSpacing: 0.5,
                          }}
                        >
                          Violation:
                        </Typography>
                        <Chip
                          size="small"
                          label={getViolationLabel(report.violation_type)}
                          color={
                            getViolationColor(report.violation_type) as any
                          }
                          variant="outlined"
                          sx={{
                            height: 22,
                            fontSize: "0.7rem",
                            fontWeight: 600,
                          }}
                        />
                      </Box>
                      {report.details && (
                        <Box
                          sx={{
                            mt: 0.5,
                            display: "flex",
                            alignItems: "baseline", // Ensures text lines up perfectly on the bottom axis
                            gap: 0.75, // Creates clean spacing between "REASON:" and the text
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              fontWeight: 700,
                              fontSize: "0.7rem",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                              flexShrink: 0, // Prevents the label from shrinking if the reason text is long
                            }}
                          >
                            REASON:
                          </Typography>

                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              fontSize: "0.8125rem",
                            }}
                          >
                            {report.details}
                          </Typography>
                        </Box>
                      )}

                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                          mt: 0.5,
                        }}
                      >
                        <Schedule
                          sx={{ fontSize: 14, color: "text.secondary" }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(report.created_at).toLocaleDateString()}{" "}
                          {new Date(report.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Typography>
                      </Box>
                    </Box>
                    {report.status === "PENDING" && (
                      <Box sx={{ display: "flex", gap: 0.75, flexShrink: 0 }}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="inherit"
                          startIcon={<Cancel sx={{ fontSize: 16 }} />}
                          onClick={() => handleActionClick(report, "dismiss")}
                          sx={{ fontSize: "0.75rem", py: 0.5 }}
                        >
                          Dismiss
                        </Button>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          startIcon={<CheckCircle sx={{ fontSize: 16 }} />}
                          onClick={() => handleActionClick(report, "resolve")}
                          sx={{ fontSize: "0.75rem", py: 0.5 }}
                        >
                          Resolve
                        </Button>
                      </Box>
                    )}
                  </Box>

                  <Box sx={{ mt: 1 }}>
                    <Button
                      size="small"
                      onClick={() => toggleReportExpand(report.id)}
                      endIcon={
                        isExpanded ? (
                          <ExpandLess fontSize="small" />
                        ) : (
                          <ExpandMore fontSize="small" />
                        )
                      }
                      sx={{ fontSize: "0.75rem", textTransform: "none", p: 0 }}
                    >
                      {isExpanded ? "Hide Details" : "View Details"}
                    </Button>
                  </Box>

                  <Collapse in={isExpanded}>
                    <Divider sx={{ my: 1.5 }} />
                    <Grid container spacing={1.5}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Paper
                          sx={{
                            p: 1.5,
                            bgcolor: alpha("#2563eb", 0.04),
                            borderRadius: 1.5,
                            border: `1px solid ${alpha("#2563eb", 0.1)}`,
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 600, display: "block", mb: 0.5 }}
                          >
                            Reporter
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {report.reporter?.name || "Unknown"}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <Email
                              sx={{ fontSize: 12, color: "text.secondary" }}
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {report.reporter?.email || "N/A"}
                            </Typography>
                          </Box>
                        </Paper>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Paper
                          sx={{
                            p: 1.5,
                            bgcolor: alpha("#ef4444", 0.04),
                            borderRadius: 1.5,
                            border: `1px solid ${alpha("#ef4444", 0.1)}`,
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontWeight: 600, display: "block", mb: 0.5 }}
                          >
                            Reported User
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {report.reported_user?.name || "Unknown"}
                          </Typography>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                            }}
                          >
                            <Email
                              sx={{ fontSize: 12, color: "text.secondary" }}
                            />
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {report.reported_user?.email || "N/A"}
                            </Typography>
                          </Box>
                        </Paper>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<Visibility sx={{ fontSize: 16 }} />}
                          onClick={() => handleViewContent(report)}
                          sx={{ fontSize: "0.75rem", mt: 0.5 }}
                        >
                          View Reported Content
                        </Button>
                      </Grid>
                    </Grid>
                  </Collapse>
                </CardContent>
              </AdminCard>
            );
          })}
        </Box>
      )}

      {/* Action Dialog */}
      <Dialog
        open={actionDialogOpen}
        onClose={() => {
          setActionDialogOpen(false);
          setReason("");
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          {actionType === "dismiss" ? "Dismiss Report" : "Resolve Report"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5 }}>
            <TextField
              label="Reason"
              multiline
              rows={3}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for this action..."
              size="small"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setActionDialogOpen(false);
              setReason("");
            }}
            size="small"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            color={actionType === "dismiss" ? "inherit" : "success"}
            onClick={handleActionConfirm}
            disabled={!reason || actionLoading}
            size="small"
          >
            {actionType === "dismiss" ? "Dismiss" : "Resolve"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Content Dialog */}
      <Dialog
        open={contentDialogOpen}
        onClose={() => {
          setContentDialogOpen(false);
          setReportedContent(null);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Reported Content</DialogTitle>
        <DialogContent>
          {contentLoading ? (
            <Box sx={{ pt: 1.5 }}>
              <Skeleton variant="text" height={32} />
              <Skeleton variant="text" height={64} />
              <Skeleton variant="text" height={32} />
            </Box>
          ) : reportedContent ? (
            <Box sx={{ pt: 1.5 }}>
              <Chip
                label={reportedContent.type}
                color="primary"
                size="small"
                sx={{ mb: 2, fontWeight: 600 }}
              />

              {reportedContent.type === "POST" && (
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {reportedContent.title}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Author
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {reportedContent.author?.name ||
                        reportedContent.author?.email ||
                        "Unknown"}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Status
                    </Typography>
                    <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                      <Chip size="small" label={reportedContent.status} />
                      {reportedContent.is_deleted && (
                        <Chip size="small" label="Deleted" color="error" />
                      )}
                    </Box>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Created
                    </Typography>
                    <Typography variant="body2">
                      {new Date(reportedContent.created_at).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Post ID
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}
                    >
                      {reportedContent.id}
                    </Typography>
                  </Grid>
                </Grid>
              )}

              {reportedContent.type === "COMMENT" && (
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="caption" color="text.secondary">
                      Comment
                    </Typography>
                    <Paper
                      sx={{
                        p: 1.5,
                        mt: 0.5,
                        bgcolor: alpha("#e2e8f0", 0.1),
                        borderRadius: 1,
                      }}
                    >
                      <Typography variant="body2">
                        {typeof reportedContent.content === "string"
                          ? reportedContent.content
                          : JSON.stringify(reportedContent.content, null, 2)}
                      </Typography>
                    </Paper>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Author
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {reportedContent.author?.name ||
                        reportedContent.author?.email ||
                        "Unknown"}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Created
                    </Typography>
                    <Typography variant="body2">
                      {new Date(reportedContent.created_at).toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>
              )}

              {reportedContent.type === "USER" && (
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Name
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {reportedContent.name || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body2">
                      {reportedContent.email}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Role
                    </Typography>
                    <Chip
                      size="small"
                      label={reportedContent.role || "author"}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption" color="text.secondary">
                      Status
                    </Typography>
                    <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                      <Chip
                        size="small"
                        label={
                          reportedContent.is_active ? "Active" : "Inactive"
                        }
                        color={
                          reportedContent.is_active ? "success" : "default"
                        }
                      />
                      {reportedContent.is_suspended && (
                        <Chip size="small" label="Suspended" color="error" />
                      )}
                    </Box>
                  </Grid>
                </Grid>
              )}
            </Box>
          ) : (
            <Box sx={{ pt: 1.5, textAlign: "center" }}>
              <Typography color="error">
                Failed to load reported content
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setContentDialogOpen(false);
              setReportedContent(null);
            }}
            size="small"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
