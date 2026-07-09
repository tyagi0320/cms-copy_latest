import { Box, LinearProgress } from "@mui/material";
import { Navigate } from "react-router-dom";
import { type ReactNode } from "react";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";

interface GuestRouteProps {
  children: ReactNode;
}

/**
 * Guest routes (login/register) render immediately so the page is never blank
 * while session restore runs in the background. Redirect only after init completes.
 */
export default function GuestRoute({ children }: GuestRouteProps) {
  const { user, isAuthenticated, isInitializing } = useAuth();

  if (!isInitializing && isAuthenticated) {
    return (
      <Navigate
        to={user?.role === "admin" ? "/admin/dashboard" : "/app/workspace"}
        replace
      />
    );
  }

  return (
    <>
      {isInitializing && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 99999,
          }}
        >
          <LinearProgress color="primary" sx={{ height: 3 }} />
        </Box>
      )}
      {children}
    </>
  );
}
