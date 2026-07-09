import { Box, Typography, alpha, useTheme, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  description?: string;
  action?: ReactNode;
  sx?: SxProps<Theme>;
}

export default function PageHeader({
  title,
  subtitle,
  description,
  action,
  sx,
}: PageHeaderProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        mb: 3.5,
        pb: 3,
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
        ...sx,
      }}
    >
      <Box sx={{ maxWidth: 640 }}>
        <Box
          sx={{
            width: 32,
            height: 3,
            borderRadius: 2,
            background: theme.customGradients.primary,
            mb: 2,
          }}
        />
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            letterSpacing: "-0.03em",
            mb: subtitle || description ? 1 : 0,
            fontSize: { xs: "1.5rem", md: "1.75rem" },
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ fontWeight: 500, mb: description ? 1 : 0 }}
          >
            {subtitle}
          </Typography>
        )}
        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ lineHeight: 1.75, maxWidth: 560 }}
          >
            {description}
          </Typography>
        )}
      </Box>
      {action && (
        <Box sx={{ display: "flex", gap: 1, flexShrink: 0, alignItems: "flex-start" }}>
          {action}
        </Box>
      )}
    </Box>
  );
}
