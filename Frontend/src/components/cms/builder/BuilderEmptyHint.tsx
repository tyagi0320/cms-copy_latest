import { Box, Typography, alpha, useTheme } from "@mui/material";
import type { ReactNode } from "react";

interface BuilderEmptyHintProps {
  icon: ReactNode;
  title: string;
  description: string;
}

export default function BuilderEmptyHint({ icon, title, description }: BuilderEmptyHintProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: 4,
        px: 3,
        textAlign: "center",
        borderRadius: 2.5,
        border: `1px dashed ${alpha(theme.palette.divider, 0.8)}`,
        bgcolor: alpha(theme.palette.primary.main, 0.03),
      }}
    >
      <Box
        sx={{
          color: "primary.main",
          opacity: 0.7,
          mb: 1.5,
          display: "flex",
          justifyContent: "center",
        }}
      >
        {icon}
      </Box>
      <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>
        {title}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6, maxWidth: 280, mx: "auto", display: "block" }}>
        {description}
      </Typography>
    </Box>
  );
}
