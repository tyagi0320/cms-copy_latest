import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  useTheme,
  alpha,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  Grid,
  Skeleton,
} from "@mui/material";
import {
  Person,
  MoreVert,
  Block,
  Delete,
  Email,
  Schedule,
  Warning,
  CheckCircle,
} from "@mui/icons-material";
import { adminService } from "../../services/adminService";
import type { AdminAuthor, ViolationType } from "../../types/admin.types";
import { VIOLATION_TYPE_OPTIONS } from "../../types/admin.types";

export default function AuthorsPage() {
  const theme = useTheme();
  const [authors, setAuthors] = useState<AdminAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<AdminAuthor | null>(null);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [violationType, setViolationType] = useState<ViolationType>("NONE");
  const [suspendHours, setSuspendHours] = useState(24);
  const [actionLoading, setActionLoading] = useState(false);

  const loadAuthors = useCallback(async () => {
    try {
      const data = await adminService.getAuthors();
      setAuthors(data);
    } catch (error) {
      console.error("Failed to load authors:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuthors();
  }, [loadAuthors]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, author: AdminAuthor) => {
    setAnchorEl(event.currentTarget);
    setSelectedAuthor(author);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedAuthor(null);
  };

  const handleSuspend = async () => {
    if (!selectedAuthor) return;
    setActionLoading(true);
    try {
      await adminService.suspendUser(selectedAuthor.id, {
        reason,
        violation_type: violationType,
        hours: suspendHours,
      });
      setSuspendDialogOpen(false);
      resetDialog();
      loadAuthors();
    } catch (error) {
      console.error("Failed to suspend user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedAuthor) return;
    setActionLoading(true);
    try {
      await adminService.deleteUser(selectedAuthor.id, {
        reason,
        violation_type: violationType,
      });
      setDeleteDialogOpen(false);
      resetDialog();
      loadAuthors();
    } catch (error) {
      console.error("Failed to delete user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const resetDialog = () => {
    setReason("");
    setViolationType("NONE");
    setSuspendHours(24);
    setSelectedAuthor(null);
  };

  const getStatusChip = (author: AdminAuthor) => {
    if (author.is_suspended) {
      return (
        <Chip
          size="small"
          icon={<Warning />}
          label="Suspended"
          color="error"
          sx={{ fontWeight: 600 }}
        />
      );
    }
    if (author.is_active) {
      return (
        <Chip
          size="small"
          icon={<CheckCircle />}
          label="Active"
          color="success"
          sx={{ fontWeight: 600 }}
        />
      );
    }
    return (
      <Chip
        size="small"
        label="Inactive"
        sx={{ fontWeight: 600 }}
      />
    );
  };

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto" }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
          Authors Management
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage all authors in the system
        </Typography>
      </Box>

      {loading ? (
        <Grid container spacing={3}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={i}>
              <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <Grid container spacing={3}>
          {authors.map((author) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={author.id}>
              <Card
                sx={{
                  borderRadius: 3,
                  border: `1px solid ${alpha("#e2e8f0", 0.5)}`,
                  transition: "all 0.3s ease",
                  "&:hover": {
                    borderColor: theme.palette.primary.main,
                    boxShadow: `0 8px 24px ${alpha("#2563eb", 0.15)}`,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 2 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar
                        sx={{
                          width: 48,
                          height: 48,
                          bgcolor: alpha("#2563eb", 0.1),
                          color: theme.palette.primary.main,
                          fontWeight: 700,
                        }}
                      >
                        {author.name?.charAt(0).toUpperCase() || author.email.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {author.name || "Unknown"}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <Email sx={{ fontSize: 14, color: "text.secondary" }} />
                          <Typography variant="caption" color="text.secondary">
                            {author.email}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, author)}
                      sx={{ color: "text.secondary" }}
                    >
                      <MoreVert />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
                    {getStatusChip(author)}
                    <Chip
                      size="small"
                      icon={<Person />}
                      label={author.role}
                      sx={{ fontWeight: 600 }}
                    />
                  </Box>

                  {author.is_suspended && author.suspended_until && (
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: alpha("#ef4444", 0.1),
                        mb: 2,
                      }}
                    >
                      <Typography variant="caption" color="error.main" sx={{ fontWeight: 600 }}>
                        Suspended until {new Date(author.suspended_until).toLocaleDateString()}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                    <Schedule sx={{ fontSize: 16 }} />
                    <Typography variant="caption">
                      Joined {new Date(author.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={() => { setSuspendDialogOpen(true); handleMenuClose(); }}>
          <ListItemIcon>
            <Block color="warning" />
          </ListItemIcon>
          <ListItemText>Suspend User</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setDeleteDialogOpen(true); handleMenuClose(); }} sx={{ color: "error.main" }}>
          <ListItemIcon>
            <Delete color="error" />
          </ListItemIcon>
          <ListItemText>Delete User</ListItemText>
        </MenuItem>
      </Menu>

      {/* Suspend Dialog */}
      <Dialog open={suspendDialogOpen} onClose={() => { setSuspendDialogOpen(false); resetDialog(); }} maxWidth="sm" fullWidth>
        <DialogTitle>Suspend User</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Reason"
              multiline
              rows={3}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for suspension..."
            />
            <FormControl fullWidth>
              <InputLabel>Violation Type</InputLabel>
              <Select
                value={violationType}
                label="Violation Type"
                onChange={(e) => setViolationType(e.target.value as ViolationType)}
              >
                {VIOLATION_TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Duration (Hours)"
              type="number"
              fullWidth
              value={suspendHours}
              onChange={(e) => setSuspendHours(parseInt(e.target.value, 10))}
              slotProps={{ htmlInput: { min: 1 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setSuspendDialogOpen(false); resetDialog(); }}>Cancel</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleSuspend}
            disabled={!reason || actionLoading}
          >
            Suspend
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => { setDeleteDialogOpen(false); resetDialog(); }} maxWidth="sm" fullWidth>
        <DialogTitle>Delete User Permanently</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
            <Typography color="error" sx={{ mb: 1 }}>
              Warning: This action cannot be undone. All user data will be permanently deleted.
            </Typography>
            <TextField
              label="Reason"
              multiline
              rows={3}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for deletion..."
            />
            <FormControl fullWidth>
              <InputLabel>Violation Type</InputLabel>
              <Select
                value={violationType}
                label="Violation Type"
                onChange={(e) => setViolationType(e.target.value as ViolationType)}
              >
                {VIOLATION_TYPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setDeleteDialogOpen(false); resetDialog(); }}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={!reason || actionLoading}
          >
            Delete Permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
