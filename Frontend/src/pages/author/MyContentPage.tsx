import { Box, Button, Grid, Skeleton } from "@mui/material";
import { Article } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { cmsService } from "../../services/cmsService";
import type { Post } from "../../types/cms.types";
import PageHeader from "../../components/ui/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import ContentPostCard from "../../components/cms/feed/ContentPostCard";

export default function MyContentPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadPosts = async () => {
    try {
      const data = await cmsService.getMyPublished();
      setPosts(data);
    } catch {
      toast.error("Failed to load content");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, []);

  const handleDelete = async (postId: string) => {
    try {
      await cmsService.deletePost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
      toast.success("Post deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleUnpublish = async (postId: string) => {
    try {
      await cmsService.unpublishPost(postId);
      setPosts((previous) => previous.filter((post) => post.id !== postId));
      toast.success("Moved back to draft");
    } catch {
      toast.error("Unpublish failed");
    }
  };

  return (
    <Box>
      <PageHeader
        title="My Content"
        subtitle={`${posts.length} published ${posts.length === 1 ? "post" : "posts"}`}
        description="All your live articles in one place. Unpublish to move back to drafts, or delete permanently when you're done."
        action={
          <Button variant="contained" size="small" onClick={() => navigate("/app/workspace")}>
            Create Post
          </Button>
        }
      />

      {loading ? (
        <Grid container spacing={2.5}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Grid size={{ xs: 12, md: 6 }} key={i}>
              <Skeleton variant="rounded" height={220} sx={{ borderRadius: 3 }} />
            </Grid>
          ))}
        </Grid>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Article}
          title="No published posts yet"
          description="Create a post from your workspace and publish it to see it here."
          actionLabel="Go to Workspace"
          onAction={() => navigate("/app/workspace")}
        />
      ) : (
        <Grid container spacing={2.5}>
          {posts.map((post) => (
            <Grid size={{ xs: 12, md: 6 }} key={post.id}>
              <ContentPostCard
                variant="published"
                post={post}
                onUnpublish={handleUnpublish}
                onDelete={handleDelete}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
