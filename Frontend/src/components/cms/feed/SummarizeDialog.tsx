import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  Fade,
  Divider,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import { useState, useEffect, useCallback } from "react";
import { ragApi } from "../../../api/ragApi";
import toast from "react-hot-toast";

interface Props {
  open: boolean;
  onClose: () => void;
  postId: string;
  postTitle?: string;
}

export default function SummarizeDialog({
  open,
  onClose,
  postId,
  postTitle,
}: Props) {
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSummary("");

    try {
      const response = await ragApi.summarizePost(postId);
      
      if (response.data.success) {
        setSummary(response.data.summary);
      } else {
        setError("Failed to generate summary. Please try again.");
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { detail?: string } }; message?: string })?.response?.data?.detail || 
                          (err as { message?: string })?.message || 
                          "An error occurred while generating the summary.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchSummary();
    }
  }, [open, fetchSummary]);

  const handleCopy = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      toast.success("Summary copied to clipboard!");
    }
  };

  const handleClose = () => {
    setSummary("");
    setError(null);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: (theme) =>
            theme.palette.mode === "dark"
              ? "linear-gradient(135deg, #111827 0%, #1a1f2e 100%)"
              : "linear-gradient(135deg, #ffffff 0%, #fafbfc 100%)",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <AutoAwesomeIcon
            sx={{
              color: "primary.main",
              fontSize: 28,
            }}
          />
          <Box>
            <Typography variant="h6" fontWeight={700}>
              AI Summary
            </Typography>
            {postTitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {postTitle.length > 40 ? `${postTitle.substring(0, 40)}...` : postTitle}
              </Typography>
            )}
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          disabled={loading}
          sx={{
            color: "text.secondary",
            "&:hover": { backgroundColor: "action.hover" },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ py: 3 }}>
        {loading && (
          <Fade in={loading}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                py: 8,
                gap: 3,
              }}
            >
              <CircularProgress size={50} thickness={4} />
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body1" color="text.secondary">
                  Generating summary...
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  Analyzing your content
                </Typography>
              </Box>
            </Box>
          </Fade>
        )}

        {error && !loading && (
          <Box
            sx={{
              py: 6,
              textAlign: "center",
              backgroundColor: (theme) =>
                theme.palette.mode === "dark" ? "error.dark" : "error.light",
              borderRadius: 2,
              border: 1,
              borderColor: "error.main",
            }}
          >
            <Typography color="error.main" variant="body1">
              {error}
            </Typography>
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={fetchSummary}
              sx={{ mt: 2 }}
            >
              Try Again
            </Button>
          </Box>
        )}

        {summary && !loading && !error && (
          <Fade in={!loading && !!summary}>
            <Box>
              <Box
                sx={{
                  p: 3,
                  backgroundColor: (theme) =>
                    theme.palette.mode === "dark"
                      ? "rgba(99, 102, 241, 0.1)"
                      : "rgba(99, 102, 241, 0.05)",
                  borderRadius: 2,
                  border: 1,
                  borderColor: "primary.light",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    lineHeight: 1.8,
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {summary}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mt: 2,
                  justifyContent: "flex-end",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  Powered by AI
                </Typography>
              </Box>
            </Box>
          </Fade>
        )}
      </DialogContent>

      {!loading && !error && summary && (
        <>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
            <Button onClick={handleClose} color="inherit">
              Close
            </Button>
            <Button
              variant="outlined"
              startIcon={<ContentCopyIcon />}
              onClick={handleCopy}
            >
              Copy
            </Button>
            <Button
              variant="contained"
              startIcon={<AutoAwesomeIcon />}
              onClick={fetchSummary}
            >
              Regenerate
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}