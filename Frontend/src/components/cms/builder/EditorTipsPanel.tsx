import {
  Box,
  Stack,
  Typography,
  Chip,
  LinearProgress,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Lightbulb,
  CheckCircle,
  InfoOutlined,
} from "@mui/icons-material";
import type { Section, Template } from "../../../types/cms.types";

interface Props {
  template: Template;
  title: string;
  sections: Section[];
  postId: string | null;
}

const TIPS = [
  "Save your draft before uploading images or videos.",
  "Drag the handle on each section, column, or block to reorder.",
  "Use the Preview tab to see how readers will view your post.",
  "Add categories and tags to help readers discover your content.",
];

export default function EditorTipsPanel({ template, title, sections, postId }: Props) {
  const theme = useTheme();
  const limits = template.schema.limits;

  const totalBlocks = sections.reduce(
    (acc, section) =>
      acc + section.data.columns.reduce((colAcc, col) => colAcc + col.blocks.length, 0),
    0,
  );

  const titleProgress = Math.min((title.length / 5) * 100, 100);
  const hasTitle = title.trim().length >= 5;
  const hasContent = totalBlocks > 0;

  const checklist = [
    { label: "Title (min 5 chars)", done: hasTitle },
    { label: "Draft saved to server", done: Boolean(postId) },
    { label: "At least one content block", done: hasContent },
  ];

  return (
    <Stack spacing={2.5}>
      {/* Template info */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          bgcolor: alpha(theme.palette.background.paper, 0.6),
        }}
      >
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 1 }}>
          Template
        </Typography>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {template.name}
        </Typography>
        <Stack direction="row" flexWrap="wrap" gap={0.75}>
          <Chip size="small" label={`${limits.max_sections} sections max`} variant="outlined" />
          <Chip size="small" label={`${limits.max_columns_per_section} cols/section`} variant="outlined" />
          <Chip size="small" label={`${limits.max_blocks_per_column} blocks/col`} variant="outlined" />
          {template.schema.allowed_blocks.map((block) => (
            <Chip key={block} size="small" label={block} sx={{ textTransform: "capitalize" }} />
          ))}
        </Stack>
      </Box>

      {/* Progress */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          bgcolor: alpha(theme.palette.background.paper, 0.6),
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2 }}>
          Post Progress
        </Typography>
        <Stack spacing={1.5} sx={{ mb: 2 }}>
          {checklist.map((item) => (
            <Box key={item.label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <CheckCircle
                sx={{
                  fontSize: 18,
                  color: item.done ? "success.main" : "text.disabled",
                }}
              />
              <Typography
                variant="body2"
                color={item.done ? "text.primary" : "text.secondary"}
              >
                {item.label}
              </Typography>
            </Box>
          ))}
        </Stack>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: "block" }}>
          Title strength
        </Typography>
        <LinearProgress
          variant="determinate"
          value={titleProgress}
          sx={{ height: 6, borderRadius: 3, mb: 2 }}
        />
        <Stack direction="row" justifyContent="space-between">
          <Typography variant="caption" color="text.secondary">
            {sections.length} section{sections.length !== 1 ? "s" : ""}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {totalBlocks} block{totalBlocks !== 1 ? "s" : ""}
          </Typography>
        </Stack>
      </Box>

      {/* Tips */}
      <Box
        sx={{
          p: 2.5,
          borderRadius: 3,
          background: theme.customGradients.card,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
          <Lightbulb sx={{ fontSize: 20, color: "primary.main" }} />
          <Typography variant="subtitle2" fontWeight={700}>
            Editor Tips
          </Typography>
        </Box>
        <Stack spacing={1.25}>
          {TIPS.map((tip) => (
            <Box key={tip} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
              <InfoOutlined sx={{ fontSize: 16, color: "text.secondary", mt: 0.25, flexShrink: 0 }} />
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                {tip}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>
    </Stack>
  );
}
