import { Card, alpha, useTheme } from "@mui/material";
import type { ReactNode } from "react";

interface AdminCardProps {
  children: ReactNode;
  accent?: string;
  dimmed?: boolean;
  onClick?: () => void;
}

export default function AdminCard({ children, accent, dimmed, onClick }: AdminCardProps) {
  const theme = useTheme();
  const accentColor = accent ?? theme.palette.primary.main;

  return (
    <Card
      onClick={onClick}
      sx={{
        borderRadius: 3,
        overflow: "hidden",
        position: "relative",
        cursor: onClick ? "pointer" : "default",
        opacity: dimmed ? 0.75 : 1,
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: `linear-gradient(90deg, ${accentColor}, ${alpha(accentColor, 0.35)})`,
        },
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: theme.customShadows?.cardHover ?? 4,
          borderColor: alpha(accentColor, 0.35),
        },
      }}
    >
      {children}
    </Card>
  );
}
