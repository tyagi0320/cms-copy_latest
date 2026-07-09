import { Box } from "@mui/material";
import { Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import Navbar from "../components/navigation/Navbar";
import Sidebar, { drawerWidth, collapsedWidth } from "../components/navigation/Sidebar";

export default function AuthorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const isEditor = location.pathname.includes("/editor");

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <Box
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          ml: sidebarOpen ? `${drawerWidth}px` : `${collapsedWidth}px`,
          transition: (theme) =>
            theme.transitions.create("margin-left", {
              easing: theme.transitions.easing.sharp,
              duration: 250,
            }),
          minWidth: 0,
        }}
      >
        <Navbar />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2.5, sm: 3.5, md: 5 },
            maxWidth: isEditor ? "100%" : 1080,
            width: "100%",
            mx: "auto",
            overflow: "hidden",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
