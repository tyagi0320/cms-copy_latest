import {
  Box,
  Card,
  Stack,
  Button,
  TextField,
  Typography,
  Autocomplete,
  Chip,
  Tabs,
  Tab,
  alpha,
  Paper,
  Divider,
  useTheme,
  Drawer,
  IconButton,
} from "@mui/material";
import {
  Save,
  ExitToApp,
  Publish,
  Edit,
  Visibility,
  Help,
  Info,
} from "@mui/icons-material";
import { useEffect, useMemo, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import BuilderCanvas from "../../components/cms/builder/BuilderCanvas";
import EditorTipsPanel from "../../components/cms/builder/EditorTipsPanel";
import PreviewPanel from "../../components/cms/render/PreviewPanel";
import { cmsService } from "../../services/cmsService";
import type { Category, Tag, Section, Template } from "../../types/cms.types";
import EmptyState from "../../components/ui/EmptyState";
import { DashboardCustomize } from "@mui/icons-material";

export default function PostEditorPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { postId } = useParams<{ postId: string }>();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(
    () => {
      const stored = sessionStorage.getItem("selectedTemplate");
      return stored ? JSON.parse(stored) : null;
    },
  );

  const storageKey = useMemo(() => {
    if (postId) return `cms-post-${postId}`;
    if (selectedTemplate?.id)
      return `cms-unsaved-template-${selectedTemplate.id}`;
    return "cms-unsaved-fallback";
  }, [postId, selectedTemplate?.id]);

  const [title, setTitle] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [tagNames, setTagNames] = useState<string[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [activeTab, setActiveTab] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [draftSaved, setDraftSaved] = useState(!!postId);
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<string>("");

  const currentSnapshot = useMemo(() => {
    return JSON.stringify({ title: title.trim(), sections, categoryIds, tagNames });
  }, [title, sections, categoryIds, tagNames]);

  useEffect(() => {
    if (!initialized) return;
    if (postId && lastSavedSnapshot) {
      setDraftSaved(currentSnapshot === lastSavedSnapshot);
    } else if (!postId) {
      setDraftSaved(false);
    }
  }, [currentSnapshot, lastSavedSnapshot, initialized, postId]);

  useEffect(() => {
    const loadTaxonomy = async () => {
      try {
        const [cats, tgs] = await Promise.all([
          cmsService.getCategories(),
          cmsService.getTags(),
        ]);
        setCategories(cats);
        setTags(tgs);
      } catch {
        toast.error("Failed to load taxonomy");
      }
    };
    void loadTaxonomy();
  }, []);

  useEffect(() => {
    const loadEditor = async () => {
      setInitialized(false);
      try {
        const localData = localStorage.getItem(storageKey);

        if (localData) {
          const parsed = JSON.parse(localData);
          setTitle(parsed.title ?? "");
          setSections(parsed.sections ?? []);
          setCategoryIds(parsed.categoryIds ?? []);
          setTagNames(parsed.tagNames ?? []);
          if (parsed.template) {
            setSelectedTemplate(parsed.template);
            sessionStorage.setItem(
              "selectedTemplate",
              JSON.stringify(parsed.template),
            );
          }
          setInitialized(true);
          return;
        }

        if (postId) {
          const post = await cmsService.getPost(postId);
          setTitle(post.title ?? "");
          setSections(post.content ?? []);
          setCategoryIds(post.categories?.map((c: Category) => c.id) ?? []);
          setTagNames(post.tags?.map((t: Tag) => t.name) ?? []);

          if (post.template_id) {
            const template = await cmsService.getTemplate(post.template_id);
            setSelectedTemplate(template);
            sessionStorage.setItem(
              "selectedTemplate",
              JSON.stringify(template),
            );
          }

          const snapshot = JSON.stringify({
            title: (post.title ?? "").trim(),
            sections: post.content ?? [],
            categoryIds: post.categories?.map((c: Category) => c.id) ?? [],
            tagNames: post.tags?.map((t: Tag) => t.name) ?? [],
          });
          setLastSavedSnapshot(snapshot);
        }
        setInitialized(true);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load draft data assets cleanly");
        setInitialized(true);
      }
    };
    void loadEditor();
  }, [postId, storageKey]);

  useEffect(() => {
    if (!initialized) return;
    if (!postId && !selectedTemplate) return;

    const dataToSave = {
      title,
      sections,
      categoryIds,
      tagNames,
      template: selectedTemplate,
      updatedAt: Date.now(),
    };

    localStorage.setItem(storageKey, JSON.stringify(dataToSave));
  }, [
    initialized,
    storageKey,
    title,
    sections,
    categoryIds,
    tagNames,
    selectedTemplate,
    postId,
  ]);

  const handleSaveDraft = async (): Promise<boolean> => {
    if (title.trim().length < 5) {
      toast.error("Title must contain at least 5 characters");
      return false;
    }
    if (!selectedTemplate) {
      toast.error("Template tracking reference is missing");
      return false;
    }
    const payload = {
      title,
      content: sections,
      template_id: selectedTemplate.id,
      category_ids: categoryIds,
      tag_names: tagNames,
    };
    try {
      if (!postId) {
        const post = await cmsService.createPost(payload);
        const existing = localStorage.getItem(storageKey);

        if (existing) {
          localStorage.setItem(`cms-post-${post.id}`, existing);
          localStorage.removeItem(
            `cms-unsaved-template-${selectedTemplate.id}`,
          );
        }

        toast.success("Draft created successfully");
        setDraftSaved(true);
        const snapshot = JSON.stringify({ title: title.trim(), sections, categoryIds, tagNames });
        setLastSavedSnapshot(snapshot);
        sessionStorage.removeItem("selectedTemplate");
        navigate(`/app/workspace/editor/${post.id}`, { replace: true });
        return true;
      }

      await cmsService.updatePost(postId, payload);
      toast.success("Draft updated successfully");
      setDraftSaved(true);
      const snapshot = JSON.stringify({ title: title.trim(), sections, categoryIds, tagNames });
      setLastSavedSnapshot(snapshot);
      return true;
    } catch {
      toast.error("Failed to save draft details to server");
      return false;
    }
  };

  const handleSaveDraftAndExit = async () => {
    const success = await handleSaveDraft();
    if (success) {
      sessionStorage.removeItem("selectedTemplate");
      navigate("/app/workspace");
    }
  };

  const handlePublish = async () => {
    if (!postId) {
      toast.error("Save your current draft before publishing");
      return;
    }
    if (!draftSaved) {
      toast.error("You have unsaved changes. Save draft before publishing");
      return;
    }
    try {
      await cmsService.publishPost(postId);
      localStorage.removeItem(storageKey);
      sessionStorage.removeItem("selectedTemplate");
      navigate("/app/my-content");
    } catch (error: any) {
      const message = error?.response?.data?.detail?.error?.message;
      toast.error(message ?? "Publish sequence failed");
    }
  };

  if (!selectedTemplate && !postId && initialized) {
    return (
      <EmptyState
        icon={DashboardCustomize}
        title="No template selected"
        description="Choose a template from your workspace to start creating content."
        actionLabel="Go to Workspace"
        onAction={() => navigate("/app/workspace")}
      />
    );
  }

  return (
    <Box sx={{ width: "100%", minWidth: 0, overflow: "hidden" }}>
      {/* Sticky action bar */}
      <Paper
        elevation={0}
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          mb: 3,
          p: 2,
          borderRadius: 3,
          bgcolor: alpha(theme.palette.background.paper, 0.85),
          backdropFilter: "blur(12px)",
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: "-0.02em" }}>
            Post Editor
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {postId ? "Editing draft" : "New post"}
          </Typography>
        </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center" }}>
            {!draftSaved && (
              <Paper
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.warning.main, 0.1),
                  border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`,
                }}
              >
                <Info sx={{ fontSize: 16, color: "warning.main" }} />
                <Typography variant="caption" sx={{ color: "warning.main", fontWeight: 600 }}>
                  Save your draft first to enable publishing
                </Typography>
              </Paper>
            )}
            {selectedTemplate && (
              <IconButton
                size="small"
                onClick={() => setHelpOpen(true)}
                sx={{
                  border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                  borderRadius: 2,
                }}
                aria-label="Template info and tips"
              >
                <Help fontSize="small" />
              </IconButton>
            )}
            <Button
              variant="outlined"
              size="small"
              startIcon={<Save fontSize="small" />}
              onClick={handleSaveDraft}
            >
              Save Draft
            </Button>
            <Button
              variant="outlined"
              size="small"
              color="inherit"
              startIcon={<ExitToApp fontSize="small" />}
              onClick={handleSaveDraftAndExit}
            >
              Save & Exit
            </Button>
            <Button
              variant="contained"
              size="small"
              startIcon={<Publish fontSize="small" />}
              onClick={handlePublish}
              disabled={!draftSaved || !postId}
              sx={{
                opacity: draftSaved ? 1 : 0.6,
                transition: "opacity 0.2s ease",
              }}
            >
              Publish
            </Button>
          </Box>
      </Paper>

      <Card sx={{ borderRadius: 3, overflow: "hidden", maxWidth: 960, mx: "auto" }}>
        <Stack spacing={0} sx={{ width: "100%", minWidth: 0 }}>
          <Box sx={{ px: 3, pt: 2, borderBottom: 1, borderColor: "divider" }}>
            <Tabs value={activeTab} onChange={(_, value) => setActiveTab(value)}>
              <Tab label="Editor" icon={<Edit fontSize="small" />} iconPosition="start" />
              <Tab label="Preview" icon={<Visibility fontSize="small" />} iconPosition="start" />
            </Tabs>
          </Box>

          <Stack spacing={3} sx={{ p: 3, width: "100%", minWidth: 0 }}>
            <TextField
              fullWidth
              label="Post Title"
              placeholder="Give your post a compelling title…"
              value={title}
              slotProps={{ htmlInput: { maxLength: 200 } }}
              helperText={`${title.length}/200 · min 5 characters to save`}
              onChange={(e) => setTitle(e.target.value)}
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 2,
              }}
            >
              <Autocomplete
                multiple
                options={categories}
                getOptionLabel={(option) => option.name}
                value={categories.filter((cat) => categoryIds.includes(cat.id))}
                onChange={(_, value) => setCategoryIds(value.map((cat) => cat.id))}
                renderInput={(params) => (
                  <TextField {...params} label="Categories" placeholder="Select categories" />
                )}
              />

              <Autocomplete
                multiple
                freeSolo
                options={tags.map((t) => t.name)}
                value={tagNames}
                onChange={(_, value) => setTagNames(value as string[])}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      key={`${option}-${index}`}
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField {...params} label="Tags" placeholder="Add tags" />
                )}
              />
            </Box>

            <Divider />

            {activeTab === 0 && selectedTemplate && (
              <BuilderCanvas
                sections={sections}
                template={selectedTemplate}
                postId={postId ?? null}
                onChange={setSections}
              />
            )}

            {activeTab === 1 && (
              <Box
                sx={{
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  p: 2,
                  overflow: "auto",
                }}
              >
                <PreviewPanel title={title} sections={sections} />
              </Box>
            )}
          </Stack>
        </Stack>
      </Card>

      <Drawer
        anchor="right"
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        PaperProps={{
          sx: { width: { xs: "100%", sm: 360 }, p: 3 },
        }}
      >
        {selectedTemplate && (
          <EditorTipsPanel
            template={selectedTemplate}
            title={title}
            sections={sections}
            postId={postId ?? null}
          />
        )}
      </Drawer>
    </Box>
  );
}
