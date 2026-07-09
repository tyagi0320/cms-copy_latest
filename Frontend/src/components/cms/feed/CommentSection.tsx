import {
  Stack,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";

import { useEffect, useState } from "react";

import toast from "react-hot-toast";

import { interactionService } from "../../../services/interactionService";

import type { Comment } from "../../../types/interaction.types";

import CommentItem from "./CommentItem";

interface Props {
  postId: string;
  currentUserId: string;
  onReport: (comment: Comment) => void;
  onCommentCreated?: () => void;
}

export default function CommentSection({
  postId,
  currentUserId,
  onReport,
  onCommentCreated,
}: Props) {
  const [comments, setComments] =
    useState<Comment[]>([]);

  const [content, setContent] =
    useState("");

  const [deleteOpen, setDeleteOpen] =
    useState(false);

  const [selectedComment, setSelectedComment] =
    useState<Comment | null>(null);

  const loadComments = async () => {
    try {
      const data =
        await interactionService.getComments(
          postId,
        );

      setComments(data);
    } catch {
      toast.error(
        "Failed loading comments",
      );
    }
  };

  useEffect(() => {
    void loadComments();
  }, [postId]);

  const addComment = async () => {
    if (!content.trim()) {
      return;
    }

    try {
      await interactionService.addComment(
        postId,
        content,
      );

      setContent("");

      await loadComments();

      onCommentCreated?.();

      toast.success(
        "Comment posted",
      );
    } catch {
      toast.error(
        "Failed posting comment",
      );
    }
  };

  const handleDeleteClick = (
    comment: Comment,
  ) => {
    setSelectedComment(comment);

    setDeleteOpen(true);
  };

  const confirmDelete =
    async () => {
      if (!selectedComment) {
        return;
      }

      try {
        await interactionService.deleteComment(
          selectedComment.id,
        );

        setComments(
          (previous) =>
            previous.filter(
              (comment) =>
                comment.id !==
                selectedComment.id,
            ),
        );

        setDeleteOpen(false);

        setSelectedComment(
          null,
        );

        onCommentCreated?.();

        toast.success(
          "Comment deleted",
        );
      } catch {
        toast.error(
          "Failed deleting comment",
        );
      }
    };

  return (
    <>
      <Stack spacing={2}>
        <TextField
          multiline
          rows={3}
          label="Write a comment"
          value={content}
          onChange={(e) =>
            setContent(
              e.target.value,
            )
          }
        />

        <Button
          variant="contained"
          onClick={addComment}
        >
          Post Comment
        </Button>

        {comments.map(
          (comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={
                currentUserId
              }
              onReport={
                onReport
              }
              onDelete={
                handleDeleteClick
              }
            />
          ),
        )}
      </Stack>

      <Dialog
        open={deleteOpen}
        onClose={() =>
          setDeleteOpen(false)
        }
      >
        <DialogTitle>
          Delete Comment
        </DialogTitle>

        <DialogContent>
          Are you sure you want
          to delete this comment?
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() =>
              setDeleteOpen(
                false,
              )
            }
          >
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={
              confirmDelete
            }
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}