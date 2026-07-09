import {
  Avatar,
  Card,
  CardContent,
  CardActions,
  Typography,
  Stack,
  Button,
  Chip,
} from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import PublishIcon from "@mui/icons-material/Publish";
import UnpublishedIcon from "@mui/icons-material/Unpublished";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { getAvatarUrl } from "../../../utils/avatar";
import { useNavigate } from "react-router-dom";
import type { Post } from "../../../types/cms.types";
import PostPreview from "../feed/PostPreview";

interface Props {
  post: Post;
  showEdit?: boolean;
  showPublish?: boolean;
  showDelete?: boolean;
  showUnpublish?: boolean;
  onDelete?: (postId: string) => void;
  onPublish?: (postId: string) => void;
  onUnpublish?: (postId: string) => void;
}

export default function PostCard({
  post,
  showEdit = false,
  showPublish = false,
  showDelete = false,
  showUnpublish = false,
  onDelete,
  onPublish,
  onUnpublish,
}: Props) {
  const navigate = useNavigate();

  // Check if the view action should be allowed
  const isPublishedAndActive = post.status === "published" && !post.is_deleted;
  
  const authorAvatar = getAvatarUrl({
    avatar_url: post.author_avatar_url,
    avatar_id: post.author_avatar_id,
  })

  return (
    <Card
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        borderRadius: 3,
        boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
        border: "1px solid #eef2f6",
      }}
    >
      {/* Top Body Area */}
      <CardContent
        sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}
      >
        {/* User Profile Header */}
        <Stack
          direction="row"
          spacing={2}
          mb={2}
          alignItems="center"
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar src={authorAvatar}>
              {post.author_name?.[0]}
            </Avatar>
            <div>
              <Typography fontWeight={600}>
                {post.author_name ?? "Author"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Updated: {new Date(post.updated_at).toLocaleDateString()}
              </Typography>
            </div>
          </Stack>

          {/* Status Badge */}
          {post.is_deleted ? (
            <Chip
              size="small"
              color="warning"
              icon={<WarningAmberIcon />}
              label="Removed"
            />
          ) : (
            <Chip
              size="small"
              color={post.status === "published" ? "success" : "default"}
              label={post.status === "published" ? "Published" : "Draft"}
            />
          )}
        </Stack>

        {/* Post Title with layout safety clamp */}
        <Typography
          variant="h6"
          mb={2}
          sx={{
            fontWeight: 700,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {post.title}
        </Typography>

        {/* Moderation Warn Banner if item is deleted */}
        {post.is_deleted && (
          <Typography color="warning.main" variant="body2" mb={2}>
            This post was removed by a moderator and is no longer visible on the
            platform.
          </Typography>
        )}

        {/* Dynamic preview content wrapper */}
        <div style={{ marginTop: "auto", width: "100%" }}>
          <PostPreview sections={post.content} />
        </div>
      </CardContent>

      {/* Bottom Actions Row pinned cleanly to card footer base */}
      <CardActions
        sx={{
          p: 2,
          pt: 1,
          borderTop: "1px solid #f1f5f9",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        {/* Management Actions */}
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
          {showEdit && !post.is_deleted && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/app/workspace/editor/${post.id}`)}
              sx={{ textTransform: "none" }}
            >
              Edit
            </Button>
          )}

          {showPublish && !post.is_deleted && (
            <Button
              size="small"
              variant="contained"
              startIcon={<PublishIcon />}
              onClick={() => onPublish?.(post.id)}
              sx={{ textTransform: "none" }}
            >
              Publish
            </Button>
          )}

          {showUnpublish && !post.is_deleted && (
            <Button
              size="small"
              variant="outlined"
              startIcon={<UnpublishedIcon />}
              onClick={() => onUnpublish?.(post.id)}
              sx={{ textTransform: "none" }}
            >
              Move to Draft
            </Button>
          )}

          {showDelete && (
            <Button
              size="small"
              color="error"
              variant="outlined"
              startIcon={<DeleteIcon />}
              onClick={() => onDelete?.(post.id)}
              sx={{ textTransform: "none" }}
            >
              Delete
            </Button>
          )}
        </Stack>

        {/* Standard View Action - Only visible if published and active */}
        {isPublishedAndActive ? (
          <Button
            size="small"
            variant="text"
            onClick={() => navigate(`/app/posts/${post.id}`)}
            sx={{ fontWeight: 600, textTransform: "none" }}
          >
            View
          </Button>
        ) : (
          <div /> // Keeps flexbox space-between layout intact when button is missing
        )}
      </CardActions>
    </Card>
  );
}
