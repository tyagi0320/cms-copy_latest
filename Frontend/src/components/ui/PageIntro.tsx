import { Box, Typography, alpha, useTheme } from "@mui/material";
import type { ReactNode } from "react";

interface PageIntroProps {
  children: ReactNode;
  icon?: ReactNode;
}

/** Contextual intro banner — adds breathing room and helpful copy on inner pages */
export default function PageIntro({ children, icon }: PageIntroProps) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        mb: 3,
        p: 2.5,
        borderRadius: 3,
        background: theme.customGradients.card,
        border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        display: "flex",
        gap: 2,
        alignItems: "flex-start",
      }}
    >
      {icon && (
        <Box
          sx={{
            p: 1,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: "primary.main",
            display: "flex",
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      )}
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
        {children}
      </Typography>
    </Box>
  );
}
