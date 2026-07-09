import { Box, Paper, Typography, alpha, useTheme } from "@mui/material";
import type { ReactNode } from "react";

interface FilterPanelProps {
  title?: string;
  icon?: ReactNode;
  children: ReactNode;
}

export default function FilterPanel({ title = "Filters", icon, children }: FilterPanelProps) {
  const theme = useTheme();

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        mb: 3,
        borderRadius: 3,
        border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
        bgcolor: alpha(theme.palette.background.paper, 0.7),
        backdropFilter: "blur(8px)",
      }}
    >
      {(title || icon) && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          {icon}
          <Typography variant="subtitle2" fontWeight={700}>
            {title}
          </Typography>
        </Box>
      )}
      {children}
    </Paper>
  );
}
