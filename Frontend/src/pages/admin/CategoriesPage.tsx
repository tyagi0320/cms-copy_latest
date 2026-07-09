import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  useTheme,
  alpha,
  Grid,
  Skeleton,
} from "@mui/material";
import {
  Category as CategoryIcon,
  Add,
  Delete,
  Label,
} from "@mui/icons-material";
import { adminService } from "../../services/adminService";
import type { Category } from "../../types/admin.types";

export default function CategoriesPage() {
  const theme = useTheme();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const data = await adminService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleCreate = async () => {
    setActionLoading(true);
    try {
      await adminService.createCategory(categoryName);
      setCreateDialogOpen(false);
      setCategoryName("");
      loadCategories();
    } catch (error) {
      console.error("Failed to create category:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;
    setActionLoading(true);
    try {
      await adminService.deleteCategory(selectedCategory.id);
      setDeleteDialogOpen(false);
      setSelectedCategory(null);
      loadCategories();
    } catch (error) {
      console.error("Failed to delete category:", error);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      <Box sx={{ mb: 3, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
            Categories Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create and manage content categories
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="small"
          startIcon={<Add sx={{ fontSize: 18 }} />}
          onClick={() => setCreateDialogOpen(true)}
        >
          Create Category
        </Button>
      </Box>

      {loading ? (
        <Grid container spacing={1.5}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={i}>
              <Skeleton variant="rounded" height={100} sx={{ borderRadius: 2 }} />
            </Grid>
          ))}
        </Grid>
      ) : categories.length === 0 ? (
        <Card sx={{ borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
          <CardContent sx={{ p: 4, textAlign: "center" }}>
            <Label sx={{ fontSize: 48, color: "text.secondary", mb: 1.5 }} />
            <Typography variant="h6" color="text.secondary" sx={{ mb: 0.5 }}>
              No categories yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create your first category to organize content
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={1.5}>
          {categories.map((category) => (
            <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={category.id}>
              <Card
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  bgcolor: "background.paper",
                  transition: "border-color 0.15s ease",
                  "&:hover": {
                    borderColor: alpha("#2563eb", 0.3),
                  },
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", mb: 1.5 }}>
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
                      <CategoryIcon sx={{ fontSize: 20 }} />
                    </Box>
                    <IconButton
                      size="small"
                      sx={{ color: "error.main" }}
                      onClick={() => {
                        setSelectedCategory(category);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Delete sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                    {category.name}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Create Category</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5 }}>
            <TextField
              label="Category Name"
              fullWidth
              size="small"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              placeholder="e.g., Technology, Lifestyle"
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateDialogOpen(false)} size="small">Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={!categoryName || actionLoading}
            size="small"
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Category</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ pt: 1 }}>
            Are you sure you want to delete <strong>{selectedCategory?.name}</strong>? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteDialogOpen(false)} size="small">Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={actionLoading}
            size="small"
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}