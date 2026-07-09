import { useEffect, useState, useCallback } from "react";
import {
  Box,
  Typography,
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
  Style,
  Add,
  Delete,
  ViewList,
} from "@mui/icons-material";
import PageHeader from "../../components/ui/PageHeader";
import AdminCard from "../../components/ui/AdminCard";
import EmptyState from "../../components/ui/EmptyState";
import { adminService } from "../../services/adminService";
import type { Template } from "../../types/admin.types";

export default function TemplatesPage() {
  const theme = useTheme();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [templateName, setTemplateName] = useState("");
  const [templateSchema, setTemplateSchema] = useState("{}");
  const [actionLoading, setActionLoading] = useState(false);

  const loadTemplates = useCallback(async () => {
    try {
      const data = await adminService.getTemplates();
      setTemplates(data);
    } catch (error) {
      console.error("Failed to load templates:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const handleCreate = async () => {
    setActionLoading(true);
    try {
      let schemaObj = {};
      try {
        schemaObj = JSON.parse(templateSchema);
      } catch {
        // invalid JSON, use empty
      }
      await adminService.createTemplate(templateName, schemaObj);
      setCreateDialogOpen(false);
      setTemplateName("");
      setTemplateSchema("{}");
      loadTemplates();
    } catch (error) {
      console.error("Failed to create template:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedTemplate) return;
    setActionLoading(true);
    try {
      await adminService.deleteTemplate(selectedTemplate.id);
      setDeleteDialogOpen(false);
      setSelectedTemplate(null);
      loadTemplates();
    } catch (error) {
      console.error("Failed to delete template:", error);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Templates Management"
        subtitle={`${templates.length} templates`}
        description="Create and manage post templates that define allowed blocks, sections, and layout limits for authors."
        action={
          <Button
            variant="contained"
            size="small"
            startIcon={<Add sx={{ fontSize: 18 }} />}
            onClick={() => setCreateDialogOpen(true)}
          >
            Create Template
          </Button>
        }
      />

      {loading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={i}>
              <Skeleton variant="rounded" height={140} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : templates.length === 0 ? (
        <EmptyState
          icon={ViewList}
          title="No templates yet"
          description="Create your first template to define how authors structure their posts."
          actionLabel="Create Template"
          onAction={() => setCreateDialogOpen(true)}
        />
      ) : (
        <Grid container spacing={2}>
          {templates.map((template) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={template.id}>
              <AdminCard accent="#A78BFA">
                <CardContent sx={{ p: 2.5, pt: 3 }}>
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1.5 }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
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
                        <Style sx={{ fontSize: 20 }} />
                      </Box>
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {template.name}
                      </Typography>
                    </Box>
                    </Box>
                    <IconButton
                      size="small"
                      sx={{ color: "error.main" }}
                      onClick={() => {
                        setSelectedTemplate(template);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Delete sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                </CardContent>
              </AdminCard>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Create Template</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1.5, display: "flex", flexDirection: "column", gap: 1.5 }}>
            <TextField
              label="Template Name"
              fullWidth
              size="small"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g., Blog Post, Product Page"
            />
            <TextField
              label="Schema (JSON)"
              multiline
              rows={4}
              fullWidth
              size="small"
              value={templateSchema}
              onChange={(e) => setTemplateSchema(e.target.value)}
              placeholder='{"allowed_blocks": ["text", "image"]}'
              sx={{ fontFamily: "monospace", "& .MuiInputBase-input": { fontFamily: "monospace", fontSize: "0.8125rem" } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setCreateDialogOpen(false)} size="small">Cancel</Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            disabled={!templateName || actionLoading}
            size="small"
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Delete Template</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ pt: 1 }}>
            Are you sure you want to delete <strong>{selectedTemplate?.name}</strong>? This action cannot be undone.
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