import {
  Box,
  Paper,
  Stack,
  Typography,
  useTheme,
  alpha,
  Chip,
  LinearProgress,
} from "@mui/material";
import { motion } from "framer-motion";
import {
  Image,
  VideoLibrary,
  Article,
  DragIndicator,
  Publish,
  Save,
} from "@mui/icons-material";
import Logo from "../ui/Logo";

const blocks = [
  { label: "Hero Section", icon: Article, color: "#6366F1" },
  { label: "Rich Text Block", icon: Article, color: "#8B5CF6" },
  { label: "Image Gallery", icon: Image, color: "#3B82F6" },
  { label: "Video Embed", icon: VideoLibrary, color: "#06B6D4" },
];

export default function DashboardMockup() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
    >
      <Paper
        elevation={0}
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          background: isDark ? alpha("#1E1E24", 0.95) : "#fff",
          boxShadow: isDark
            ? "0 24px 64px rgba(0,0,0,0.45)"
            : "0 24px 64px rgba(99,102,241,0.15)",
          maxWidth: 520,
          mx: "auto",
        }}
      >
        {/* Window chrome */}
        <Box
          sx={{
            px: 2,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            bgcolor: alpha(theme.palette.background.default, 0.5),
          }}
        >
          <Box sx={{ display: "flex", gap: 0.75 }}>
            {["#F43F5E", "#F59E0B", "#10B981"].map((c) => (
              <Box key={c} sx={{ width: 10, height: 10, borderRadius: "50%", bgcolor: c }} />
            ))}
          </Box>
          <Logo size={22} showText={false} />
          <Chip label="Draft" size="small" sx={{ height: 22, fontSize: "0.7rem" }} />
        </Box>

        <Stack spacing={2} sx={{ p: 2.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={600}>
              POST TITLE
            </Typography>
            <Typography variant="h6" fontWeight={700} sx={{ mt: 0.5 }}>
              Summer Product Launch 2026
            </Typography>
          </Box>

          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              border: `1px dashed ${alpha(theme.palette.primary.main, 0.35)}`,
              bgcolor: alpha(theme.palette.primary.main, 0.04),
            }}
          >
            <Typography variant="caption" color="primary.main" fontWeight={700}>
              SECTION 1 · 2 COLUMNS
            </Typography>
          </Box>

          <Stack spacing={1}>
            {blocks.map((block, i) => {
              const Icon = block.icon;
              return (
              <motion.div
                key={block.label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
              >
                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      borderColor: alpha(block.color, 0.5),
                      bgcolor: alpha(block.color, 0.06),
                    },
                  }}
                >
                  <DragIndicator sx={{ fontSize: 16, color: "text.disabled" }} />
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 1.5,
                      bgcolor: alpha(block.color, 0.12),
                      color: block.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon sx={{ fontSize: 16 }} />
                  </Box>
                  <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
                    {block.label}
                  </Typography>
                </Box>
              </motion.div>
              );
            })}
          </Stack>

          <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.75 }}>
              <Typography variant="caption" color="text.secondary">
                Completion
              </Typography>
              <Typography variant="caption" fontWeight={700}>
                82%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={82}
              sx={{ height: 5, borderRadius: 3 }}
            />
          </Box>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Box
              sx={{
                flex: 1,
                py: 1,
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.75,
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "text.secondary",
              }}
            >
              <Save sx={{ fontSize: 16 }} /> Save Draft
            </Box>
            <Box
              sx={{
                flex: 1,
                py: 1,
                borderRadius: 2,
                background: theme.customGradients.primary,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 0.75,
                fontSize: "0.8125rem",
                fontWeight: 700,
              }}
            >
              <Publish sx={{ fontSize: 16 }} /> Publish
            </Box>
          </Box>
        </Stack>
      </Paper>
    </motion.div>
  );
}
