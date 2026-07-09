import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  useTheme,
  alpha,
  Skeleton,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  Stack,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
} from "@mui/material";
import {
  AdminPanelSettings,
  Gavel,
  History,
  Block,
  Delete,
  CheckCircle,
} from "@mui/icons-material";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import { adminService } from "../../services/adminService";
import type {
  AuditLog,
  AdminReport,
  ViolationType,
} from "../../types/admin.types";
import toast from "react-hot-toast";

// Explicit Interfaces for the sub-tables to ensure robust static typing
interface ModerationQueueTableProps {
  reports: AdminReport[];
  page: number;
  rowsPerPage: number;
  onOpenAction: (report: AdminReport, action: string) => void;
}

interface AuditTrailTableProps {
  logs: AuditLog[];
  page: number;
  rowsPerPage: number;
}

export default function AuditLogsPage() {
  const theme = useTheme();

  // Layout Management State
  const [activeTab, setActiveTab] = useState<0 | 1>(0); // 0 = Moderation Queue, 1 = Audit Trail
  const [loading, setLoading] = useState<boolean>(true);

  // Core Data Stores
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Independent Pagination States for seamless tab switching
  const [queuePage, setQueuePage] = useState<number>(0);
  const [queueRowsPerPage, setQueueRowsPerPage] = useState<number>(10);
  const [auditPage, setAuditPage] = useState<number>(0);
  const [auditRowsPerPage, setAuditRowsPerPage] = useState<number>(10);

  // Unified Action Modal State Tracker
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedReport, setSelectedReport] = useState<AdminReport | null>(
    null,
  );
  const [selectedActionType, setSelectedActionType] = useState<string>("");

  // Form Submission Processing States
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [actionReason, setActionReason] = useState<string>("");
  const [actionViolation, setActionViolation] = useState<ViolationType>("NONE");
  const [suspensionHours, setSuspensionHours] = useState<number>(24);
  // Parallel Async Data Fetching Core
  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // Parallel execution ensures high performance and prevents request bottlenecks
      const [fetchedReports, fetchedLogs] = await Promise.all([
        adminService.getReports({ status: "PENDING" }), // Fetch open reports needing action
        adminService.getAuditLogs({ limit: 100, skip: 0 }), // Fetch historical trail logs
      ]);

      setReports(fetchedReports);
      setAuditLogs(fetchedLogs);
    } catch (error) {
      console.error("Critical error syncing management queues:", error);
      toast.error("Failed to synchronise security logs and reporting queues.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Tab Interaction Handler
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue as 0 | 1);
  };

  // Moderation Trigger Action Initialization Orchestrator
  const handleOpenActionModal = (report: AdminReport, action: string) => {
    setSelectedReport(report);
    setSelectedActionType(action);
    setActionReason("");
    // Set matching violation category automatically if pre-filed by the reporting user
    setActionViolation(report.violation_type || "NONE");
    setModalOpen(true);
  };

  const handleCloseActionModal = () => {
    setModalOpen(false);
    setSelectedReport(null);
    setSelectedActionType("");
    setSubmitting(false);
  };

  // Central Dynamic Action Processor Strategy
  const handleExecuteModeration = async () => {
    if (!selectedReport) return;
    if (!actionReason.trim()) {
      toast.error(
        "An administrative explanation reason is mandatory for compliance.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const targetId = selectedReport.target_id;
      const reportId = selectedReport.id;
      const userId = selectedReport.reported_user_id;

      switch (selectedActionType) {
        case "SOFT_DELETE":
          if (selectedReport.target_type === "POST") {
            await adminService.softDeletePost(targetId, {
              reason: actionReason,
              violation_type: actionViolation,
              report_id: reportId,
            });
          } else if (selectedReport.target_type === "COMMENT") {
            await adminService.deleteComment(targetId, {
              reason: actionReason,
              violation_type: actionViolation,
              report_id: reportId,
            });
          }
          break;

        case "HARD_DELETE":
          if (selectedReport.target_type === "POST") {
            await adminService.hardDeletePost(targetId, {
              reason: actionReason,
              violation_type: actionViolation,
            });
          }
          // Automatically mark report resolved after item is deleted from DB
          await adminService.resolveReport(reportId, { reason: actionReason });
          break;

        case "SUSPEND_USER":
          await adminService.suspendUser(userId, {
            reason: actionReason,
            violation_type: actionViolation,
            hours: suspensionHours,
          });
          await adminService.resolveReport(reportId, { reason: actionReason });
          break;

        case "DELETE_USER":
          await adminService.deleteUser(userId, {
            reason: actionReason,
            violation_type: actionViolation,
          });
          await adminService.resolveReport(reportId, { reason: actionReason });
          break;

        case "DISMISS":
          await adminService.dismissReport(reportId, { reason: actionReason });
          break;

        default:
          throw new Error(
            "Invalid moderation sequence context target exception.",
          );
      }

      toast.success(
        `Action successfully executed: ${selectedActionType.replace(/_/g, " ")}`,
      );
      handleCloseActionModal();
      loadDashboardData(); // Hard refresh logs data store states
    } catch (error: any) {
      console.error("Action execution exception:", error);
      toast.error(
        error?.response?.data?.detail || "Failed to commit moderation choice.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const activeEntriesCount =
    activeTab === 0 ? reports.length : auditLogs.length;
  return (
    <Box>
      <PageHeader
        title="Content Moderation & Compliance"
        subtitle={`${activeEntriesCount} unresolved items tracked`}
        description="Review reported content, process enforcement decisions, and trace historical platform security metrics below."
      />

      {/* Styled Management Control Navigation Tab Header Bar */}
      <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 3, mt: 1 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          aria-label="moderation workspace options"
        >
          <Tab
            icon={<Gavel sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label={`Moderation Queue (${reports.length})`}
            sx={{ fontWeight: 700, fontSize: "0.85rem" }}
          />
          <Tab
            icon={<History sx={{ fontSize: 18 }} />}
            iconPosition="start"
            label="System Audit Trail"
            sx={{ fontWeight: 700, fontSize: "0.85rem" }}
          />
        </Tabs>
      </Box>

      {/* --- CORE WORKSPACE LIFECYCLE ROUTER --- */}
      {loading ? (
        <Skeleton variant="rounded" height={400} sx={{ borderRadius: 3 }} />
      ) : activeTab === 0 ? (
        // TAB INDEX 0: OPEN MODERATION COMPLIANCE QUEUE
        reports.length === 0 ? (
          <EmptyState
            icon={CheckCircle}
            title="Moderation queue is empty"
            description="Excellent! There are currently no pending flags or content violation reports awaiting administrative review."
          />
        ) : (
          <Box>
            <ModerationQueueTable
              reports={reports}
              page={queuePage}
              rowsPerPage={queueRowsPerPage}
              onOpenAction={handleOpenActionModal}
            />
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={reports.length}
              rowsPerPage={queueRowsPerPage}
              page={queuePage}
              onPageChange={(_e, newPage) => setQueuePage(newPage)}
              onRowsPerPageChange={(e) => {
                setQueueRowsPerPage(parseInt(e.target.value, 10));
                setQueuePage(0);
              }}
            />
          </Box>
        )
      ) : // TAB INDEX 1: HISTORICAL IMMUTABLE AUDIT TRAIL
      auditLogs.length === 0 ? (
        <EmptyState
          icon={AdminPanelSettings}
          title="No history recorded"
          description="Administrative events, user suspensions, and programmatic actions will be safely logged here."
        />
      ) : (
        <Box>
          <AuditTrailTable
            logs={auditLogs}
            page={auditPage}
            rowsPerPage={auditRowsPerPage}
          />
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={auditLogs.length}
            rowsPerPage={auditRowsPerPage}
            page={auditPage}
            onPageChange={(_e, newPage) => setAuditPage(newPage)}
            onRowsPerPageChange={(e) => {
              setAuditRowsPerPage(parseInt(e.target.value, 10));
              setAuditPage(0);
            }}
          />
        </Box>
      )}

      {/* --- UNIFIED MODERATION ENFORCEMENT ACTIONS DIALOG --- */}
      <Dialog
        open={modalOpen}
        onClose={handleCloseActionModal}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: 4, p: 1 } }}
      >
        <DialogTitle
          sx={{ fontWeight: 800, pb: 1, textTransform: "capitalize" }}
        >
          {selectedActionType.replace(/_/g, " ").toLowerCase()} Action
        </DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ fontSize: "0.875rem", mb: 3 }}>
            You are enforcing a compliance decision against a reported{" "}
            <strong>{selectedReport?.target_type}</strong>. This action will
            generate a permanent event inside the system audit log.
          </DialogContentText>

          <Stack spacing={2.5}>
            {/* Conditional Input Field: Only show hours selection on User Suspensions */}
            {selectedActionType === "SUSPEND_USER" && (
              <TextField
                label="Suspension Duration (Hours)"
                type="number"
                size="small"
                fullWidth
                value={suspensionHours}
                onChange={(e) =>
                  setSuspensionHours(
                    Math.max(1, parseInt(e.target.value) || 24),
                  )
                }
                helperText="Specify how long this account will remain locked out from core services."
              />
            )}

            {/* Conditional Input Field: Only gather violation metadata for hard/soft structural deletes */}
            {selectedActionType !== "DISMISS" && (
              <FormControl size="small" fullWidth>
                <InputLabel id="violation-select-label">
                  Violation Category Override
                </InputLabel>
                <Select
                  labelId="violation-select-label"
                  value={actionViolation}
                  label="Violation Category Override"
                  onChange={(e) =>
                    setActionViolation(e.target.value as ViolationType)
                  }
                >
                  <MenuItem value="NONE">None / System Triage</MenuItem>
                  <MenuItem value="SPAM">Spam Content</MenuItem>
                  <MenuItem value="ADULT_CONTENT">
                    Adult / NSFW Material
                  </MenuItem>
                  <MenuItem value="ABUSIVE_LANGUAGE">
                    Abusive Language / Bullying
                  </MenuItem>
                  <MenuItem value="HATE_SPEECH">
                    Hate Speech & Direct Threats
                  </MenuItem>
                  <MenuItem value="MULTIPLE_VIOLATIONS">
                    Repetitive Violations
                  </MenuItem>
                  <MenuItem value="OTHER">
                    Other Explicit Guidelines Breach
                  </MenuItem>
                </Select>
              </FormControl>
            )}

            <TextField
              label="Administrative Justification Reason"
              multiline
              rows={3}
              fullWidth
              required
              placeholder="e.g., Content confirmed as automated promotional tracking script..."
              value={actionReason}
              onChange={(e) => setActionReason(e.target.value)}
              error={actionReason.trim() === "" && submitting}
              helperText="Describe why this disciplinary choice is being executed."
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseActionModal}
            disabled={submitting}
            variant="text"
            color="inherit"
          >
            Cancel
          </Button>
          <Button
            onClick={handleExecuteModeration}
            disabled={submitting}
            variant="contained"
            color={selectedActionType === "DISMISS" ? "success" : "error"}
          >
            {submitting ? "Processing..." : "Confirm Action"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
{
  /* =========================================================================
    SUB-TABLE COMPONENT 1: ACTIVE MODERATION COMPLIANCE QUEUE
========================================================================= */
}
function ModerationQueueTable({
  reports,
  page,
  rowsPerPage,
  onOpenAction,
}: ModerationQueueTableProps) {
  const theme = useTheme();

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}
    >
      <Table size="small">
        <TableHead sx={{ bgcolor: alpha(theme.palette.action.hover, 0.4) }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Entity
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Violation Flag
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Reporter Notes
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Date Filed
            </TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}
            >
              Enforcement Controls
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reports
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((report) => (
              <TableRow key={report.id} hover>
                <TableCell>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Chip
                      label={report.target_type}
                      size="small"
                      color={
                        report.target_type === "USER" ? "secondary" : "default"
                      }
                      sx={{ height: 20, fontSize: "0.65rem", fontWeight: 700 }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: "monospace",
                        fontSize: "0.75rem",
                        color: "text.secondary",
                      }}
                    >
                      {report.target_id.substring(0, 8)}...
                    </Typography>
                  </Stack>
                </TableCell>
                <TableCell>
                  <Chip
                    label={
                      report.violation_type
                        ? report.violation_type.replace(/_/g, " ")
                        : "NONE"
                    }
                    size="small"
                    variant="outlined"
                    color={
                      report.violation_type === "SPAM" ? "warning" : "error"
                    }
                    sx={{ height: 20, fontSize: "0.65rem", fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    maxWidth: 240,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Tooltip
                    title={
                      report.details ||
                      "No explicit notes provided by the filing user."
                    }
                    arrow
                  >
                    <Typography variant="body2" sx={{ fontSize: "0.8125rem" }}>
                      {report.details || (
                        <span style={{ opacity: 0.35 }}>No details</span>
                      )}
                    </Typography>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography
                    variant="body2"
                    sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
                  >
                    {new Date(report.created_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Stack
                    direction="row"
                    spacing={0.5}
                    justifyContent="flex-end"
                  >
                    <Tooltip title="Soft Hide Content">
                      <IconButton
                        size="small"
                        color="warning"
                        onClick={() => onOpenAction(report, "SOFT_DELETE")}
                      >
                        <Block sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Hard Purge Database Content">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onOpenAction(report, "HARD_DELETE")}
                      >
                        <Delete sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Suspend Offending Account">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => onOpenAction(report, "SUSPEND_USER")}
                      >
                        <Gavel sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Dismiss Flag / Valid Content">
                      <IconButton
                        size="small"
                        color="success"
                        onClick={() => onOpenAction(report, "DISMISS")}
                      >
                        <CheckCircle sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

{
  /* =========================================================================
    SUB-TABLE COMPONENT 2: IMMUTABLE HISTORICAL SYSTEM AUDIT TRAIL
========================================================================= */
}
function AuditTrailTable({ logs, page, rowsPerPage }: AuditTrailTableProps) {
  const theme = useTheme();

  return (
    <TableContainer
      component={Paper}
      variant="outlined"
      sx={{ borderRadius: 3, border: `1px solid ${theme.palette.divider}` }}
    >
      <Table size="small">
        <TableHead sx={{ bgcolor: alpha(theme.palette.action.hover, 0.4) }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Executed Action
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Target Entity
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Violation Class
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Admin Justification
            </TableCell>
            <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem", py: 1.5 }}>
              Logged On
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs
            .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
            .map((log) => {
              const actionIsDelete =
                log.action.includes("DELETE") || log.action.includes("SUSPEND");
              return (
                <TableRow key={log.id} hover>
                  <TableCell>
                    <Chip
                      label={log.action.replace(/_/g, " ")}
                      size="small"
                      color={
                        actionIsDelete
                          ? "error"
                          : log.action.includes("DISMISS")
                            ? "success"
                            : "primary"
                      }
                      sx={{ height: 20, fontSize: "0.65rem", fontWeight: 700 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Chip
                        label={log.target_type}
                        size="small"
                        variant="outlined"
                        sx={{ height: 18, fontSize: "0.6rem" }}
                      />
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}
                      >
                        {log.target_id
                          ? `${log.target_id.substring(0, 8)}...`
                          : "SYSTEM"}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{
                        fontSize: "0.8125rem",
                        color:
                          log.violation_type === "NONE"
                            ? "text.disabled"
                            : "text.primary",
                      }}
                    >
                      {log.violation_type || "N/A"}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ maxWidth: 280 }}>
                    {(() => {
                      // Dynamic extraction chain matching the database JSON contracts of meta_data in admin_audit_logs table
                      const trackingText =
                        log.meta_data?.reason ||
                        log.meta_data?.resolution_notes ||
                        log.meta_data?.dismissal_reason;

                      return trackingText ? (
                        <Typography
                          variant="caption"
                          display="block"
                          color="text.secondary"
                          sx={{ fontStyle: "italic", fontSize: "0.75rem" }}
                        >
                          "{String(trackingText)}"
                        </Typography>
                      ) : (
                        <Typography
                          variant="caption"
                          sx={{ color: "text.disabled" }}
                        >
                          No compliance justification provided
                        </Typography>
                      );
                    })()}
                  </TableCell>

                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{ fontSize: "0.8125rem", color: "text.secondary" }}
                    >
                      {new Date(log.created_at).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Typography>
                  </TableCell>
                </TableRow>
              );
            })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
