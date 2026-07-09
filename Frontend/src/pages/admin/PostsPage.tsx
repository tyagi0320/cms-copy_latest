import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  CardContent,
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
  Skeleton,
  Divider,
  Grid,
} from "@mui/material";
import {
  Article,
  MoreVert,
  Delete,
  Visibility,
  Restore,
  Warning,
  Schedule,
  Person,
  CalendarToday,
  Category,
  FilterList,
} from "@mui/icons-material";
import PageHeader from "../../components/ui/PageHeader";
import FilterPanel from "../../components/ui/FilterPanel";
import AdminCard from "../../components/ui/AdminCard";
import EmptyState from "../../components/ui/EmptyState";
import { adminService } from "../../services/adminService";
import type { AdminPost, ViolationType } from "../../types/admin.types";
import { VIOLATION_TYPE_OPTIONS } from "../../types/admin.types";

export default function PostsPage() {
  const theme = useTheme();
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPost, setSelectedPost] = useState<AdminPost | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [deleteType, setDeleteType] = useState<"soft" | "hard">("soft");
  const [reason, setReason] = useState("");
  const [violationType, setViolationType] = useState<ViolationType>("NONE");
  const [actionLoading, setActionLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [deletedFilter, setDeletedFilter] = useState<string>("");

  const loadPosts = useCallback(async () => {
    try {
      const params: { status?: string; is_deleted?: boolean } = {};
      if (statusFilter) params.status = statusFilter;
      if (deletedFilter === "true") params.is_deleted = true;
      else if (deletedFilter === "false") params.is_deleted = false;
      
      const data = await adminService.getPosts(Object.keys(params).length > 0 ? params : undefined);
      setPosts(data);
    } catch (error) {
      console.error("Failed to load posts:", error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, deletedFilter]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, post: AdminPost) => {
    setAnchorEl(event.currentTarget);
    setSelectedPost(post);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDelete = async () => {
    if (!selectedPost) return;
    setActionLoading(true);
    try {
      if (deleteType === "soft") {
        await adminService.softDeletePost(selectedPost.id, {
          reason,
          violation_type: violationType,
        });
      } else {
        await adminService.hardDeletePost(selectedPost.id, {
          reason,
          violation_type: violationType,
        });
      }
      setDeleteDialogOpen(false);
      resetDialog();
      loadPosts();
    } catch (error) {
      console.error("Failed to delete post:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async (post: AdminPost) => {
    setActionLoading(true);
    try {
      await adminService.restorePost(post.id);
      loadPosts();
    } catch (error) {
      console.error("Failed to restore post:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const resetDialog = () => {
    setReason("");
    setViolationType("NONE");
    setSelectedPost(null);
  };

  const openDeleteDialog = (type: "soft" | "hard") => {
    setDeleteType(type);
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const openDetailDialog = () => {
    setDetailDialogOpen(true);
    handleMenuClose();
  };

  const getAuthorName = (post: AdminPost) => {
    if (!post.author) return "Unknown";
    if (post.author.profile?.name) return post.author.profile.name;
    return post.author.email || "Unknown";
  };

  return (
    <Box>
      <PageHeader
        title="Posts Moderation"
        subtitle={`${posts.length} posts`}
        description="Review and moderate all posts in the system. Filter by status or deletion state, then take action on individual posts."
      />

      <FilterPanel title="Filters" icon={<FilterList sx={{ fontSize: 18, color: "primary.main" }} />}>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="published">Published</MenuItem>
              <MenuItem value="draft">Draft</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Deleted Status</InputLabel>
            <Select
              value={deletedFilter}
              label="Deleted Status"
              onChange={(e) => setDeletedFilter(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="false">Active</MenuItem>
              <MenuItem value="true">Deleted</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </FilterPanel>

      {loading ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={120} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Article}
          title="No posts found"
          description="No posts match your current filters. Try adjusting the status or deletion filters above."
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {posts.map((post) => (
            <AdminCard key={post.id} dimmed={post.is_deleted} accent={post.is_deleted ? "#ef4444" : theme.palette.primary.main}>
              <CardContent sx={{ p: 2.5, pt: 3 }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1.5,
                      bgcolor: alpha("#2563eb", 0.08),
                      color: theme.palette.primary.main,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Article sx={{ fontSize: 20 }} />
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {post.title}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5, flexWrap: "wrap" }}>
                      <Typography variant="caption" color="text.secondary">
                        by {getAuthorName(post)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">•</Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                        <Schedule sx={{ fontSize: 12, color: "text.secondary" }} />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(post.created_at).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                      <Chip
                        size="small"
                        label={post.status}
                        color={post.status === "published" ? "success" : "default"}
                        sx={{ height: 20, fontSize: "0.7rem" }}
                      />
                      {post.is_deleted && (
                        <Chip
                          size="small"
                          icon={<Warning sx={{ fontSize: 14 }} />}
                          label="Deleted"
                          color="error"
                          sx={{ height: 20, fontSize: "0.7rem" }}
                        />
                      )}
                      {post.categories?.slice(0, 2).map((cat) => (
                        <Chip
                          key={cat.id}
                          size="small"
                          variant="outlined"
                          label={cat.name}
                          sx={{ height: 20, fontSize: "0.7rem" }}
                        />
                      ))}
                    </Box>
                  </Box>
                  <Box sx={{ flexShrink: 0 }}>
                    {post.is_deleted ? (
                      <Button
                        size="small"
                        variant="outlined"
                        color="success"
                        startIcon={<Restore sx={{ fontSize: 16 }} />}
                        onClick={() => handleRestore(post)}
                        disabled={actionLoading}
                        sx={{ fontSize: "0.75rem", py: 0.5 }}
                      >
                        Restore
                      </Button>
                    ) : (
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, post)}
                        sx={{ color: "text.secondary" }}
                      >
                        <MoreVert fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </AdminCard>
          ))}
        </Box>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem onClick={openDetailDialog}>
          <ListItemIcon>
            <Visibility sx={{ fontSize: 18 }} />
          </ListItemIcon>
          <ListItemText sx={{ fontSize: "0.875rem" }}>View Details</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => openDeleteDialog("soft")}>
          <ListItemIcon>
            <Restore sx={{ fontSize: 18, color: "warning.main" }} />
          </ListItemIcon>
          <ListItemText sx={{ fontSize: "0.875rem" }}>Soft Delete</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => openDeleteDialog("hard")} sx={{ color: "error.main" }}>
          <ListItemIcon>
            <Delete sx={{ fontSize: 18, color: "error.main" }} />
          </ListItemIcon>
          <ListItemText sx={{ fontSize: "0.875rem" }}>Hard Delete</ListItemText>
        </MenuItem>
      </Menu>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onClose={() => setDetailDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Post Details</DialogTitle>
        <DialogContent>
          {selectedPost && (
            <Box sx={{ pt: 1.5 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                {selectedPost.title}
              </Typography>

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Person sx={{ fontSize: 18, color: "primary.main" }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">Author</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {getAuthorName(selectedPost)}
                      </Typography>
                      {selectedPost.author?.email && (
                        <Typography variant="caption" color="text.secondary">
                          {selectedPost.author.email}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CalendarToday sx={{ fontSize: 18, color: "primary.main" }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">Created</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {new Date(selectedPost.created_at).toLocaleDateString()} {new Date(selectedPost.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Box sx={{ display: "flex", gap: 0.5, mt: 0.5 }}>
                    <Chip size="small" label={selectedPost.status} color={selectedPost.status === "published" ? "success" : "default"} />
                    {selectedPost.is_deleted && <Chip size="small" icon={<Warning sx={{ fontSize: 14 }} />} label="Deleted" color="error" />}
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                    <Category sx={{ fontSize: 18, color: "primary.main", mt: 0.5 }} />
                    <Box>
                      <Typography variant="caption" color="text.secondary">Categories</Typography>
                      <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap", mt: 0.5 }}>
                        {selectedPost.categories?.length > 0 ? (
                          selectedPost.categories.map((cat) => (
                            <Chip key={cat.id} size="small" label={cat.name} variant="outlined" sx={{ height: 20, fontSize: "0.7rem" }} />
                          ))
                        ) : (
                          <Typography variant="caption" color="text.secondary">No categories</Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 1 }} />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Post ID</Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                    {selectedPost.id}
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Typography variant="caption" color="text.secondary">Author ID</Typography>
                  <Typography variant="body2" sx={{ fontFamily: "monospace", fontSize: "0.75rem" }}>
                    {selectedPost.author_id}
                  </Typography>
                </Grid>

                {selectedPost.is_deleted && (
                  <>
                    <Grid size={{ xs: 12 }}>
                      <Divider sx={{ my: 1 }} />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="caption" color="error.main">
                        This post has been soft deleted
                      </Typography>
                    </Grid>
                  </>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDetailDialogOpen(false)} size="small">Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => { setDeleteDialogOpen(false); resetDialog(); }} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>
          {deleteType === "soft" ? "Soft Delete Post" : "Permanently Delete Post"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography color={deleteType === "hard" ? "error" : "warning.main"} variant="body2" sx={{ fontWeight: 500 }}>
              {deleteType === "soft"
                ? "This post will be marked as deleted but can be restored later."
                : "Warning: This action cannot be undone. The post will be permanently removed."}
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
            color={deleteType === "soft" ? "warning" : "error"}
            onClick={handleDelete}
            disabled={!reason || actionLoading}
            size="small"
          >
            {deleteType === "soft" ? "Soft Delete" : "Delete Permanently"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
