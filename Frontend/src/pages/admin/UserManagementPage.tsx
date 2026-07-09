import {
  Box,
  Typography,
  CardContent,
  Avatar,
  Chip,
  IconButton,
  useTheme,
  TextField,
  InputAdornment,
  Grid,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  alpha,
  Tabs,
  Tab,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  FormControl,
  InputLabel,
  Select,
} from "@mui/material";

import {
  Person,
  Email,
  Schedule,
  MoreVert,
  Search,
  Block,
  Delete,
  CheckCircle,
  Warning,
} from "@mui/icons-material";
import { toast } from "react-hot-toast"
import { useEffect, useState, useCallback } from "react";

import PageHeader from "../../components/ui/PageHeader";
import FilterPanel from "../../components/ui/FilterPanel";
import AdminCard from "../../components/ui/AdminCard";
import EmptyState from "../../components/ui/EmptyState";
import { adminService } from "../../services/adminService";
import type { AdminAuthor, ViolationType } from "../../types/admin.types";
import { VIOLATION_TYPE_OPTIONS } from "../../types/admin.types";

export default function UserManagementPage() {
  const theme = useTheme();
  const [users, setUsers] = useState<AdminAuthor[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<AdminAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<AdminAuthor | null>(null);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [violationType, setViolationType] = useState<ViolationType>("NONE");
  const [suspendHours, setSuspendHours] = useState(24);
  const [actionLoading, setActionLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const data = await adminService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let filtered = users;

    if (activeTab === 1) {
      filtered = users.filter((u) => u.is_active && !u.is_suspended);
    } else if (activeTab === 2) {
      filtered = users.filter((u) => u.is_suspended);
    } else if (activeTab === 3) {
      filtered = users.filter((u) => !u.is_active && !u.is_suspended);
    }

    if (searchQuery) {
      filtered = filtered.filter(
        (user) =>
          user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [searchQuery, users, activeTab]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: AdminAuthor) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSuspend = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await adminService.suspendUser(selectedUser.id, {
        reason,
        violation_type: violationType,
        hours: suspendHours,
      });
      toast.success("User suspended successfully");
      setSuspendDialogOpen(false);
      resetDialog();
      loadUsers();
    } catch (error:any) {
      const backendError = error.response?.data?.detail || error.message;
      console.error("Failed to suspend user:", backendError);
      toast.error("Failed to suspend user");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnsuspend = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    
    try {
      await adminService.unsuspendUser(selectedUser.id);
      
      toast.success("User account active status fully restored");
      
      loadUsers();
    } catch (error: any) {
      const backendError = error.response?.data?.detail || error.message;
      console.error("Failed to lift restriction status:", backendError);
      toast.error("Failed to lift user restriction status");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await adminService.deleteUser(selectedUser.id, {
        reason,
        violation_type: violationType,
      });
      toast.success("User deleted successfully");
      setDeleteDialogOpen(false);
      resetDialog();
      loadUsers();
    } catch (error) {
      console.error("Failed to delete user:", error);
      toast.error("Failed to delete user");

    } finally {
      setActionLoading(false);
    }
  };

  const resetDialog = () => {
    setReason("");
    setViolationType("NONE");
    setSuspendHours(24);
  };

  const activeCount = users.filter((u) => u.is_active && !u.is_suspended).length;
  const suspendedCount = users.filter((u) => u.is_suspended).length;
  const inactiveCount = users.filter((u) => !u.is_active && !u.is_suspended).length;

  return (
    <Box>
      <PageHeader
        title="User Management"
        subtitle={`${users.length} total users`}
        description="Manage user accounts, review suspension status, and take action on policy violations."
      />

      <FilterPanel title="Search & Filter">
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2 }}>
            <Tabs
              value={activeTab}
              onChange={(_e, newValue) => setActiveTab(newValue)}
              sx={{ minHeight: 36 }}
              TabIndicatorProps={{ sx: { height: 2 } }}
            >
              <Tab label={`All (${users.length})`} sx={{ minHeight: 36, py: 1, fontSize: "0.8125rem" }} />
              <Tab label={`Active (${activeCount})`} sx={{ minHeight: 36, py: 1, fontSize: "0.8125rem" }} />
              <Tab label={`Suspended (${suspendedCount})`} sx={{ minHeight: 36, py: 1, fontSize: "0.8125rem" }} />
              <Tab label={`Inactive (${inactiveCount})`} sx={{ minHeight: 36, py: 1, fontSize: "0.8125rem" }} />
            </Tabs>

            <TextField
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ fontSize: 18 }} />
                    </InputAdornment>
                  ),
                },
              }}
              sx={{ minWidth: 260 }}
            />
          </Box>
      </FilterPanel>

      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={i}>
              <Skeleton variant="rounded" height={160} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : filteredUsers.length === 0 ? (
        <EmptyState icon={Person} title="No users found" description="Try adjusting your search or filter tabs to find users." />
      ) : (
        <Grid container spacing={2}>
          {filteredUsers.map((user) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={user.id}>
              <AdminCard dimmed={user.is_suspended} accent={user.is_suspended ? "#ef4444" : theme.palette.primary.main}>
                <CardContent sx={{ p: 2.5, pt: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                      <Avatar
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: alpha("#2563eb", 0.1),
                          color: theme.palette.primary.main,
                          fontSize: "1rem",
                          fontWeight: 700,
                        }}
                      >
                        {user.name?.charAt(0)?.toUpperCase() || user.email.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          {user.name || "Unknown"}
                        </Typography>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                          <Email sx={{ fontSize: 12, color: "text.secondary" }} />
                          <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.75rem" }}>
                            {user.email}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>
                    <IconButton size="small" onClick={(e) => handleMenuOpen(e, user)} sx={{ color: "text.secondary" }}>
                      <MoreVert fontSize="small" />
                    </IconButton>
                  </Box>

                  <Box sx={{ display: "flex", gap: 0.5, mb: 1, flexWrap: "wrap" }}>
                    <Chip
                      label={user.role}
                      size="small"
                      color={user.role === "admin" ? "primary" : "default"}
                      sx={{ height: 20, fontSize: "0.7rem" }}
                    />
                    <Chip
                      label={user.is_suspended ? "Suspended" : user.is_active ? "Active" : "Inactive"}
                      size="small"
                      color={user.is_suspended ? "error" : user.is_active ? "success" : "default"}
                      icon={user.is_suspended ? <Warning sx={{ fontSize: 14 }} /> : <CheckCircle sx={{ fontSize: 14 }} />}
                      sx={{ height: 20, fontSize: "0.7rem" }}
                    />
                  </Box>

                  {user.is_suspended && user.suspended_until && (
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 1,
                        bgcolor: alpha("#ef4444", 0.08),
                        mb: 1,
                      }}
                    >
                      <Typography variant="caption" color="error.main" sx={{ fontWeight: 500, fontSize: "0.7rem" }}>
                        Suspended until {new Date(user.suspended_until).toLocaleDateString()}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary" }}>
                    <Schedule sx={{ fontSize: 14 }} />
                    <Typography variant="caption" sx={{ fontSize: "0.75rem" }}>
                      Joined {new Date(user.created_at).toLocaleDateString()}
                    </Typography>
                  </Box>
                </CardContent>
              </AdminCard>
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
        {/* ✅ Dynamic Action Toggle: Swaps options automatically based on user status */}
        {selectedUser?.is_suspended ? (
          <MenuItem 
            onClick={() => {
              setAnchorEl(null); 
              void handleUnsuspend(); // Fires your API unsuspension function
            }}
            disabled={actionLoading}
            sx={{ color: "success.main" }}
          >
            <ListItemIcon>
              <CheckCircle sx={{ fontSize: 18, color: "success.main" }} />
            </ListItemIcon>
            <ListItemText sx={{ fontSize: "0.875rem" }}>Unsuspend User</ListItemText>
          </MenuItem>
        ) : (
          <MenuItem 
            onClick={() => { 
              setAnchorEl(null); 
              setSuspendDialogOpen(true); 
            }}
          >
            <ListItemIcon>
              <Block sx={{ fontSize: 18, color: "warning.main" }} />
            </ListItemIcon>
            <ListItemText sx={{ fontSize: "0.875rem" }}>Suspend User</ListItemText>
          </MenuItem>
        )}

        <MenuItem 
          onClick={() => { 
            setAnchorEl(null); 
            setDeleteDialogOpen(true); 
          }} 
          sx={{ color: "error.main" }}
        >
          <ListItemIcon>
            <Delete sx={{ fontSize: 18, color: "error.main" }} />
          </ListItemIcon>
          <ListItemText sx={{ fontSize: "0.875rem" }}>Delete User</ListItemText>
        </MenuItem>
      </Menu>

      {/* Suspend Dialog */}
      <Dialog open={suspendDialogOpen} onClose={() => { setSuspendDialogOpen(false); resetDialog(); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Suspend User</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <TextField
              label="Reason"
              multiline
              rows={2}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for suspension..."
              size="small"
            />
            <FormControl fullWidth size="small">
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
              size="small"
              slotProps={{ htmlInput: { min: 1 } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setSuspendDialogOpen(false); resetDialog(); }} size="small">Cancel</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={handleSuspend}
            disabled={!reason || actionLoading}
            size="small"
          >
            Suspend
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => { setDeleteDialogOpen(false); resetDialog(); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Delete User Permanently</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography color="error" variant="body2" sx={{ fontWeight: 500 }}>
              Warning: This action cannot be undone. All user data will be permanently deleted.
            </Typography>
            <TextField
              label="Reason"
              multiline
              rows={2}
              fullWidth
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter reason for deletion..."
              size="small"
            />
            <FormControl fullWidth size="small">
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
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => { setDeleteDialogOpen(false); resetDialog(); }} size="small">Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={!reason || actionLoading}
            size="small"
          >
            Delete Permanently
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}