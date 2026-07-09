import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  TextField,
  CircularProgress,
  Fade,
  Divider,
  Paper,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import PersonIcon from "@mui/icons-material/Person";

import { useState } from "react";
import { ragApi } from "../../../api/ragApi";
import toast from "react-hot-toast";

interface Message {
  id: number;
  type: "user" | "ai";
  content: string;
  timestamp: Date;
}

interface Props {
  open: boolean;
  onClose: () => void;
  postId: string;
  postTitle?: string;
}

export default function AskQuestionDialog({
  open,
  onClose,
  postId,
  postTitle,
}: Props) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) {
      toast.error("Please enter a question");
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      type: "user",
      content: question.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuestion("");
    setLoading(true);

    try {
      const response = await ragApi.askQuestion(postId, userMessage.content);

      if (response.data.success) {
        const aiMessage: Message = {
          id: Date.now() + 1,
          type: "ai",
          content: response.data.answer,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error("Failed to get answer");
      }
      } catch (err: unknown) {
        const errorMessage =
          (err as { response?: { data?: { detail?: string } }; message?: string })?.response?.data?.detail ||
          (err as { message?: string })?.message ||
          "An error occurred while processing your question.";

      const errorMessageObj: Message = {
        id: Date.now() + 1,
        type: "ai",
        content: `Error: ${errorMessage}`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessageObj]);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  const handleClose = () => {
    setMessages([]);
    setQuestion("");
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          height: "80vh",
          maxHeight: "800px",
          display: "flex",
          flexDirection: "column",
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
          <SmartToyIcon
            sx={{
              color: "secondary.main",
              fontSize: 28,
            }}
          />
          <Box>
            <Typography variant="h6" fontWeight={700}>
              Ask AI
            </Typography>
            {postTitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {postTitle.length > 50 ? `${postTitle.substring(0, 50)}...` : postTitle}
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

      <DialogContent
        sx={{
          flex: 1,
          overflow: "hidden",
          p: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            flex: 1,
            overflow: "auto",
            p: 2,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            backgroundColor: (theme) =>
              theme.palette.mode === "dark"
                ? "rgba(0, 0, 0, 0.2)"
                : "rgba(0, 0, 0, 0.02)",
          }}
        >
          {messages.length === 0 && !loading && (
            <Fade in>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "100%",
                  gap: 2,
                  color: "text.secondary",
                }}
              >
                <SmartToyIcon sx={{ fontSize: 60, opacity: 0.3 }} />
                <Typography variant="h6" sx={{ opacity: 0.5 }}>
                  Ask a question about this post
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ opacity: 0.5, textAlign: "center", maxWidth: 400 }}
                >
                  I'll analyze the content and provide answers based on what's in the
                  post. Try asking about key topics, details, or summaries.
                </Typography>
              </Box>
            </Fade>
          )}

          {messages.map((message) => (
            <Fade in key={message.id}>
              <Box
                sx={{
                  display: "flex",
                  gap: 1.5,
                  alignItems: "flex-start",
                  flexDirection: message.type === "user" ? "row-reverse" : "row",
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 1,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor:
                      message.type === "user"
                        ? "primary.main"
                        : "secondary.main",
                    color: "white",
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                  }}
                >
                  {message.type === "user" ? (
                    <PersonIcon fontSize="small" />
                  ) : (
                    <SmartToyIcon fontSize="small" />
                  )}
                </Paper>

                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    maxWidth: "75%",
                    backgroundColor: (theme) =>
                      message.type === "user"
                        ? theme.palette.mode === "dark"
                          ? "primary.dark"
                          : "primary.light"
                        : theme.palette.mode === "dark"
                        ? "background.paper"
                        : "grey.50",
                    border: 1,
                    borderColor:
                      message.type === "user" ? "primary.main" : "divider",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ lineHeight: 1.7, whiteSpace: "pre-wrap" }}
                  >
                    {message.content}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 1, display: "block", opacity: 0.7 }}
                  >
                    {message.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Typography>
                </Paper>
              </Box>
            </Fade>
          ))}

          {loading && (
            <Fade in>
              <Box
                sx={{
                  display: "flex",
                  gap: 1.5,
                  alignItems: "flex-start",
                }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 1,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "secondary.main",
                    color: "white",
                    width: 36,
                    height: 36,
                  }}
                >
                  <SmartToyIcon fontSize="small" />
                </Paper>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: "background.paper",
                    border: 1,
                    borderColor: "divider",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CircularProgress size={16} />
                    <Typography variant="body2" color="text.secondary">
                      Thinking...
                    </Typography>
                  </Box>
                </Paper>
              </Box>
            </Fade>
          )}
        </Box>
      </DialogContent>

      <Divider />

      <DialogActions
        sx={{
          p: 2,
          flexDirection: "column",
          gap: 1.5,
          backgroundColor: "background.paper",
        }}
      >
        <Box
          sx={{
            width: "100%",
            display: "flex",
            gap: 1.5,
            alignItems: "flex-end",
          }}
        >
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder="Ask a question about this post..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={loading}
            variant="outlined"
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
              },
            }}
          />
          <Button
            variant="contained"
            endIcon={<SendIcon />}
            onClick={handleAsk}
            disabled={!question.trim() || loading}
            sx={{
              px: 3,
              height: 48,
              borderRadius: 2,
            }}
          >
            Ask
          </Button>
        </Box>
        <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.6 }}>
          Press Enter to send, Shift+Enter for new line
        </Typography>
      </DialogActions>
    </Dialog>
  );
}