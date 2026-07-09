import { Box, CircularProgress, Typography, useTheme } from "@mui/material";
import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "admin" | "author";
}

export default function ProtectedRoute({
  children,
  requiredRole,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isInitializing } = useAuth();
  const theme = useTheme();

  if (isInitializing) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
          bgcolor: "background.default",
        }}
      >
        <Logo size={48} />
        <CircularProgress size={32} thickness={4} />
        <Typography variant="body2" color="text.secondary">
          Loading your workspace...
        </Typography>
        <Box
          sx={{
            position: "fixed",
            inset: 0,
            background: theme.customGradients.mesh,
            pointerEvents: "none",
            opacity: 0.5,
          }}
        />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  if (requiredRole === "admin" && user?.role !== "admin") {
    return <Navigate to="/app/workspace" replace />;
  }

  return <>{children}</>;
}
