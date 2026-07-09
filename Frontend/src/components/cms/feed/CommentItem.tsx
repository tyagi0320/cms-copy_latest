import { Avatar, Paper, Stack, Typography, IconButton } from "@mui/material";

import {
  DeleteOutlined,
  FlagOutlined as FlagOutlinedIcon,
} from "@mui/icons-material";

import type { Comment } from "../../../types/interaction.types";

import { getAvatarUrl } from "../../../utils/avatar";

interface Props {
  comment: Comment;
  currentUserId: string;
  onReport: (comment: Comment) => void;
  onDelete: (comment: Comment) => void;
}

export default function CommentItem({
  comment,
  currentUserId,
  onReport,
  onDelete,
}: Props) {
  const authorAvatar = getAvatarUrl({
    avatar_url: comment.user_detail?.avatar_url,
    avatar_id: comment.user_detail?.avatar_id,
  });

  const isMyComment = comment.user_id === currentUserId;
  const isSuspendedUser = comment.content.includes("User has been suspended");

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        backgroundColor: isSuspendedUser ? "action.hover" : "background.paper",
        borderColor: isSuspendedUser ? "divider" : "outlined.border",
      }}
    >
      <Stack direction="row" spacing={2}>
        <Avatar src={authorAvatar}>
       {isSuspendedUser ? "#" : (comment.user_detail?.name?.[0] || "?")}        
       </Avatar>
        <Stack flex={1}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Stack>
              <Typography 
                fontWeight={600}
                sx={{ color: isSuspendedUser ? "text.secondary" : "text.primary" }}
              >
              {isSuspendedUser ? "Suspended User" : (comment.user_detail?.name || "Anonymous")}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                {new Date(comment.created_at).toLocaleString()}
              </Typography>
            </Stack>

            <Stack direction="row">
              {/* Hide action controls if the user is suspended to block reports/deletes */}
              {!isSuspendedUser && (
                isMyComment ? (
                  <IconButton color="error" onClick={() => onDelete(comment)}>
                    <DeleteOutlined />
                  </IconButton>
                ) : (
                  <IconButton onClick={() => onReport(comment)}>
                    <FlagOutlinedIcon />
                  </IconButton>
                )
              )}
            </Stack>
          </Stack>

          <Typography
            sx={{
              mt: 1,
              fontSize: "14px",
              lineHeight: 1.6,
              filter: isSuspendedUser ? "blur(4px)" : "none",
              userSelect: isSuspendedUser ? "none" : "auto",
              transition: "filter 0.3s ease",
              color: isSuspendedUser ? "text.secondary" : "text.primary",
            }}
            title={isSuspendedUser ? "Hidden due to account suspension" : undefined}
          >
            {comment.content}
          </Typography>
        </Stack>
      </Stack>
    </Paper>
  );
}
