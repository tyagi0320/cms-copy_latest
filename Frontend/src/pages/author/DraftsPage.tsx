import { Box, Button, Grid, Skeleton } from "@mui/material";
import { Drafts } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { cmsService } from "../../services/cmsService";
import type { Post } from "../../types/cms.types";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import ContentPostCard from "../../components/cms/feed/ContentPostCard";

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadDrafts = async () => {
    try {
      const data = await cmsService.getMyDrafts();
      setDrafts(data);
    } catch {
      toast.error("Failed to load drafts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDrafts();
  }, []);

  const handlePublish = async (postId: string) => {
    try {
      await cmsService.publishPost(postId);
      setDrafts((previous) => previous.filter((draft) => draft.id !== postId));
      toast.success("Published successfully");
    } catch (error: any) {
      const message = error?.response?.data?.detail?.error?.message;
      toast.error(message ?? "Publish failed");
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      await cmsService.deletePost(postId);
      setDrafts((previous) => previous.filter((draft) => draft.id !== postId));
      toast.success("Draft deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <Box>
      <PageHeader
        title="My Drafts"
        subtitle={`${drafts.length} draft${drafts.length !== 1 ? "s" : ""}`}
        description="Drafts auto-save as you work. Publish when ready, or continue editing from where you stopped."
        action={
          <Button variant="contained" size="small" onClick={() => navigate("/app/workspace")}>
            New Draft
          </Button>
        }
      />

      {loading ? (
        <Grid container spacing={2.5}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Grid size={{ xs: 12, md: 6 }} key={i}>
              <Skeleton variant="rounded" height={200} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : drafts.length === 0 ? (
        <EmptyState
          icon={Drafts}
          title="No drafts yet"
          description="Create a new post from the workspace — your drafts will appear here automatically."
          actionLabel="Create Post"
          onAction={() => navigate("/app/workspace")}
        />
      ) : (
        <Grid container spacing={2.5}>
          {drafts.map((post) => (
            <Grid size={{ xs: 12, md: 6 }} key={post.id}>
              <ContentPostCard
                variant="draft"
                post={post}
                onEdit={(id) => navigate(`/app/workspace/editor/${id}`)}
                onPublish={handlePublish}
                onDelete={handleDelete}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
