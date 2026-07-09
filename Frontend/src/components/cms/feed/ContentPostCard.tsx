import {
  Avatar,
  Box,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Chip,
  Stack,
  alpha,
  useTheme,
} from "@mui/material";
import {
  FavoriteBorder,
  ChatBubbleOutlineOutlined,
  Schedule,
  Edit,
  Publish,
  Delete,
  Unpublished,
  Visibility,
  Article,
  Category as CategoryIcon,
  LocalOffer,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { getAvatarUrl } from "../../../utils/avatar";
import type { Post } from "../../../types/cms.types";
import PostPreview from "./PostPreview";

type Variant = "feed" | "published" | "draft";

interface BaseProps {
  post: Post;
}

interface FeedProps extends BaseProps {
  variant: "feed";
}

interface PublishedProps extends BaseProps {
  variant: "published";
  onUnpublish: (id: string) => void;
  onDelete: (id: string) => void;
}

interface DraftProps extends BaseProps {
  variant: "draft";
  onEdit: (id: string) => void;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
}

type Props = FeedProps | PublishedProps | DraftProps;

const STATUS_STYLES = {
  published: { label: "Published", color: "#10b981", bg: alpha("#10b981", 0.12) },
  draft: { label: "Draft", color: "#64748b", bg: alpha("#64748b", 0.12) },
  removed: { label: "Removed", color: "#f59e0b", bg: alpha("#f59e0b", 0.12) },
};

function StatusBadge({ status }: { status: keyof typeof STATUS_STYLES }) {
  const s = STATUS_STYLES[status];
  return (
    <Chip
      label={s.label}
      size="small"
      sx={{
        height: 22,
        fontWeight: 700,
        fontSize: "0.7rem",
        bgcolor: s.bg,
        color: s.color,
        border: `1px solid ${alpha(s.color, 0.25)}`,
      }}
    />
  );
}

function PostCategories({ categories }: { categories: Post["categories"] }) {
  const theme = useTheme();
  if (!categories?.length) return null;

  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
        <CategoryIcon sx={{ fontSize: 14, color: "primary.main" }} />
        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 0.5 }}>
          CATEGORIES
        </Typography>
      </Box>
      <Stack direction="row" flexWrap="wrap" gap={0.75}>
        {categories.map((cat) => (
          <Chip
            key={cat.id}
            label={cat.name}
            size="small"
            sx={{
              height: 26,
              fontSize: "0.75rem",
              fontWeight: 600,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: "primary.main",
              border: `1px solid ${alpha(theme.palette.primary.main, 0.22)}`,
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}

function PostTags({ tags }: { tags: Post["tags"] }) {
  const theme = useTheme();
  if (!tags?.length) return null;

  return (
    <Box
      sx={{
        mt: 1.5,
        pt: 1.5,
        borderTop: `1px dashed ${alpha(theme.palette.divider, 0.6)}`,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.75 }}>
        <LocalOffer sx={{ fontSize: 14, color: "secondary.main" }} />
        <Typography variant="caption" color="text.secondary" fontWeight={700} sx={{ letterSpacing: 0.5 }}>
          TAGS
        </Typography>
      </Box>
      <Stack direction="row" flexWrap="wrap" gap={0.75}>
        {tags.map((tag) => (
          <Chip
            key={tag.id}
            label={`#${tag.name}`}
            size="small"
            variant="outlined"
            sx={{
              height: 24,
              fontSize: "0.72rem",
              fontWeight: 500,
              color: "text.secondary",
              borderColor: alpha(theme.palette.divider, 0.8),
              bgcolor: alpha(theme.palette.background.default, 0.5),
            }}
          />
        ))}
      </Stack>
    </Box>
  );
}

export default function ContentPostCard(props: Props) {
  const { post, variant } = props;
  const navigate = useNavigate();
  const theme = useTheme();

  const authorAvatar = getAvatarUrl({
    avatar_url: post.author_avatar_url,
    avatar_id: post.author_avatar_id,
  });

  const formattedDate = new Date(
    variant === "draft" ? post.updated_at : post.created_at,
  ).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  const accentColor =
    variant === "draft"
      ? "#64748b"
      : variant === "published"
        ? "#10b981"
        : theme.palette.primary.main;

  const handleCardClick = () => {
    if (variant === "feed") {
      navigate(`/app/posts/${post.id}`);
    }
  };

  return (
    <Card
      onClick={variant === "feed" ? handleCardClick : undefined}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        overflow: "hidden",
        position: "relative",
        cursor: variant === "feed" ? "pointer" : "default",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        width: "100%",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accentColor}, ${alpha(accentColor, 0.3)})`,
        },
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: theme.customShadows.cardHover,
          borderColor: alpha(accentColor, 0.35),
        },
      }}
    >
      <CardContent sx={{ p: 2.5, flexGrow: 1, display: "flex", flexDirection: "column" }}>
        {/* Header row */}
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", mb: 2 }}>
          {variant !== "draft" ? (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                src={authorAvatar}
                sx={{
                  width: 40,
                  height: 40,
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.06)}`,
                }}
              >
                {post.author_name?.[0]}
              </Avatar>
              <Box>
                <Typography variant="subtitle2" fontWeight={700} lineHeight={1.3}>
                  {post.author_name ?? "Author"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formattedDate}
                </Typography>
              </Box>
            </Box>
          ) : (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                sx={{
                  p: 1,
                  borderRadius: 2,
                  bgcolor: alpha("#64748b", 0.1),
                  color: "text.secondary",
                  display: "flex",
                }}
              >
                <Article sx={{ fontSize: 18 }} />
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Schedule sx={{ fontSize: 14, color: "text.secondary" }} />
                <Typography variant="caption" color="text.secondary">
                  Edited {formattedDate}
                </Typography>
              </Box>
            </Box>
          )}

          {variant === "published" && (
            <StatusBadge status={post.is_deleted ? "removed" : "published"} />
          )}
          {variant === "draft" && <StatusBadge status="draft" />}
        </Box>

        {/* Categories — above title (feed & published) */}
        {(variant === "feed" || variant === "published") && (
          <PostCategories categories={post.categories} />
        )}

        {/* Title */}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            mb: 1.5,
            fontSize: variant === "draft" ? "1.15rem" : "1.05rem",
            lineHeight: 1.35,
            letterSpacing: "-0.02em",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {post.title || (variant === "draft" ? "Untitled Draft" : post.title)}
        </Typography>

        {/* Preview snippet (feed only) */}
        {variant === "feed" && (
          <Box
            sx={{
              flex: 1,
              height: 192,
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.background.default, 0.6),
              border: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
              overflow: "hidden",
            }}
          >
            <PostPreview sections={post.content} />
          </Box>
        )}

        {/* Tags — below post body (feed & published) */}
        {(variant === "feed" || variant === "published") && (
          <PostTags tags={post.tags} />
        )}
      </CardContent>

      {/* Footer */}
      <CardActions
        sx={{
          px: 2.5,
          py: 1.75,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          bgcolor: alpha(theme.palette.background.default, 0.4),
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {variant === "feed" && (
          <>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor: alpha("#ef4444", 0.08),
                }}
              >
                <FavoriteBorder sx={{ fontSize: 16, color: "#ef4444" }} />
                <Typography variant="caption" fontWeight={700}>
                  {post.like_count ?? 0}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                }}
              >
                <ChatBubbleOutlineOutlined sx={{ fontSize: 16, color: "primary.main" }} />
                <Typography variant="caption" fontWeight={700}>
                  {post.comment_count ?? 0}
                </Typography>
              </Box>
            </Box>
            <Button
              size="small"
              variant="contained"
              startIcon={<Visibility sx={{ fontSize: 16 }} />}
              onClick={() => navigate(`/app/posts/${post.id}`)}
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600, fontSize: "0.75rem" }}
            >
              Read
            </Button>
          </>
        )}

        {variant === "published" && (
          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", width: "100%", justifyContent: "flex-end" }}>
            {!post.is_deleted && (
              <Button
                size="small"
                variant="contained"
                startIcon={<Visibility sx={{ fontSize: 16 }} />}
                onClick={() => navigate(`/app/posts/${post.id}`)}
                sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
              >
                View
              </Button>
            )}
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<Unpublished sx={{ fontSize: 16 }} />}
              onClick={() => (props as PublishedProps).onUnpublish(post.id)}
              sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
            >
              Unpublish
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<Delete sx={{ fontSize: 16 }} />}
              onClick={() => (props as PublishedProps).onDelete(post.id)}
              sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
            >
              Delete
            </Button>
          </Box>
        )}

        {variant === "draft" && (
          <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap", width: "100%", justifyContent: "flex-end" }}>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              startIcon={<Edit sx={{ fontSize: 16 }} />}
              onClick={() => (props as DraftProps).onEdit(post.id)}
              sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
            >
              Edit
            </Button>
            <Button
              size="small"
              variant="contained"
              color="success"
              startIcon={<Publish sx={{ fontSize: 16 }} />}
              onClick={() => (props as DraftProps).onPublish(post.id)}
              sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
            >
              Publish
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<Delete sx={{ fontSize: 16 }} />}
              onClick={() => (props as DraftProps).onDelete(post.id)}
              sx={{ borderRadius: 2, textTransform: "none", fontSize: "0.75rem" }}
            >
              Delete
            </Button>
          </Box>
        )}
      </CardActions>
    </Card>
  );
}
