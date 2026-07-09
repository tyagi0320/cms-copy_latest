import { Box, Button, Typography, alpha, useTheme } from "@mui/material";
import type { ReactNode } from "react";
import type { SvgIconComponent } from "@mui/icons-material";

interface EmptyStateProps {
  icon: SvgIconComponent;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: ReactNode;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
}: EmptyStateProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        py: 8,
        px: 3,
        borderRadius: 3,
        border: `1px dashed ${alpha(theme.palette.divider, 0.8)}`,
        background: theme.customGradients.card,
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          borderRadius: "20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 3,
          background: alpha(theme.palette.primary.main, 0.1),
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        }}
      >
        <Icon sx={{ fontSize: 36, color: "primary.main" }} />
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
        {title}
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ maxWidth: 400, mb: 3, lineHeight: 1.7 }}
      >
        {description}
      </Typography>
      {(actionLabel || secondaryAction) && (
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "center" }}>
          {actionLabel && onAction && (
            <Button variant="contained" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
          {secondaryAction}
        </Box>
      )}
    </Box>
  );
}
