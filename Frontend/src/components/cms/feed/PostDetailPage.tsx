import {
  Avatar,
  Box,
  Button,
  LinearProgress,
  Paper,
  Stack,
  Typography,
  Divider,
} from "@mui/material";

import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ChatBubbleOutline from "@mui/icons-material/ChatBubbleOutlineOutlined";
import FlagOutlinedIcon from "@mui/icons-material/FlagOutlined";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import QuestionAnswerIcon from "@mui/icons-material/QuestionAnswer";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import toast from "react-hot-toast";

import PostRenderer from "../render/PostRenderer";
import CommentSection from "./CommentSection";
import ReportDialog from "./ReportDialog";

import SummarizeDialog from "./SummarizeDialog";
import AskQuestionDialog from "./AskQuestionDialog";
import { cmsService } from "../../../services/cmsService";
import { interactionService } from "../../../services/interactionService";

import { getAvatarUrl } from "../../../utils/avatar";

import type { Comment } from "../../../types/interaction.types";
import type { Post } from "../../../types/cms.types";

import { useAuth } from "../../../context/AuthContext";

export default function PostDetailPage() {

  const { postId } = useParams<{
    postId: string;
  }>();

  const [loading, setLoading] = useState(true);

  const [post, setPost] = useState<Post | null>(null);

  const [reportOpen, setReportOpen] = useState(false);

  const [reportTarget, setReportTarget] = useState<{
    targetType: "POST" | "COMMENT";

    targetId: string;

    reportedUserId: string;
  } | null>(null);

  const [summarizeOpen, setSummarizeOpen] = useState(false);
  const [askQuestionOpen, setAskQuestionOpen] = useState(false);

  const loadPost = async () => {
    if (!postId) {
      return;
    }

    try {
      setLoading(true);
      const data = await cmsService.getPost(postId);

      setPost({
        ...data,
        like_count: data.like_count??0,
        comment_count: data.comment_count??0,
        is_liked_by_me: data.is_liked_by_me ?? false,
      });
    } catch {
      toast.error("Failed to load post");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPost();
  }, [postId]);

  const handleLike = async () => {
    if (!post || !postId) {
      return;
    }

    try {
      const result = await interactionService.toggleLike(postId);

      setPost((previous)=> previous? {
        ...previous,
        like_count: result.total_likes,
        is_liked_by_me: result.is_liked_by_me,
      }:previous,
    );
    } catch {
      toast.error("Failed to update like");
    }
  };

  const reportPost = () => {
    if (!post) {
      return;
    }

    setReportTarget({
      targetType: "POST",

      targetId: post.id,

      reportedUserId: post.author_id,
    });

    setReportOpen(true);
  };

  const reportComment = (comment: Comment) => {
    setReportTarget({
      targetType: "COMMENT",

      targetId: comment.id,

      reportedUserId: comment.user_id,
    });

    setReportOpen(true);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={8}>
        <LinearProgress />
      </Box>
    );
  }

  if (!post) {
    return (
      <Box p={4}>
        <Typography>Post not found</Typography>
      </Box>
    );
  }
  
  const authorAvatar = getAvatarUrl({
    avatar_url: post.author_avatar_url,
    avatar_id: post.author_avatar_id,
  });

  const {user} = useAuth();

  return (
    <>
      {reportTarget && (
        <ReportDialog
          open={reportOpen}
          onClose={() => setReportOpen(false)}
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          reportedUserId={reportTarget.reportedUserId}
        />
      )}

      <SummarizeDialog
        open={summarizeOpen}
        onClose={() => setSummarizeOpen(false)}
        postId={post.id}
        postTitle={post.title}
      />

      <AskQuestionDialog
        open={askQuestionOpen}
        onClose={() => setAskQuestionOpen(false)}
        postId={post.id}
        postTitle={post.title}
      />

      <Box maxWidth={1000} mx="auto" p={4}>
        <Stack spacing={4}>
          <Paper
            sx={{
              p: 4,
            }}
          >
            <Stack spacing={4}>
              <Stack direction="row" spacing={2} alignItems="center">
                <Avatar
                  src={authorAvatar}
                  sx={{
                    width: 56,
                    height: 56,
                  }}
                >
                  {post.author_name?.[0]}
                </Avatar>

                <Stack>
                  <Typography fontWeight={600} variant="h6">
                    {post.author_name ?? "Author"}
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    {new Date(post.created_at).toLocaleString()}
                  </Typography>
                </Stack>
              </Stack>

              <Typography variant="h3">{post.title}</Typography>

              <PostRenderer sections={post.content} />

              <Divider sx={{ my: 2 }} />

              <Stack direction="row" spacing={2} alignItems="center">
                <Button
                  startIcon={
                    Boolean(post.is_liked_by_me) ? (<FavoriteIcon color="error"/>) : (
                      <FavoriteBorderIcon />
                    )
                  }
                  onClick={handleLike}
                >
                  {post.like_count ?? 0}
                </Button>

                <Button startIcon={<ChatBubbleOutline />}>
                  {post.comment_count ?? 0}
                </Button>

                <Button
                  color="error"
                  startIcon={<FlagOutlinedIcon />}
                  onClick={reportPost}
                >
                  Report
                </Button>

                <Box sx={{ flex: 1 }} />

                <Button
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() => setSummarizeOpen(true)}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  Summarize
                </Button>

                <Button
                  variant="contained"
                  startIcon={<QuestionAnswerIcon />}
                  onClick={() => setAskQuestionOpen(true)}
                  sx={{ textTransform: "none", fontWeight: 600 }}
                >
                  Ask Question
                </Button>
              </Stack>
            </Stack>
          </Paper>

          <Paper
            sx={{
              p: 4,
            }}
          >
            <Stack spacing={3}>
              <Typography variant="h5">Comments</Typography>

              <CommentSection 
              postId={post.id} 
              currentUserId={user?.id??""}
              onReport={reportComment} 
              onCommentCreated={()=>{
                void loadPost();
              }} />
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </>
  );
}
