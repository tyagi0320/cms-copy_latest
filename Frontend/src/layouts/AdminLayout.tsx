import { Box, CssBaseline, useTheme, alpha, Tooltip, Typography, Chip } from "@mui/material";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Dashboard,
  Article,
  Flag,
  History,
  ChevronLeft,
  ChevronRight,
  Logout,
  ManageAccounts,
  Category,
  Style,
  LightMode,
  DarkMode,
  Shield,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { useThemeMode } from "../context/ThemeContext";
import Logo from "../components/ui/Logo";

const DRAWER_WIDTH = 260;
const DRAWER_WIDTH_COLLAPSED = 72;

interface MenuItem {
  label: string;
  icon: typeof Dashboard;
  path: string;
}

const overviewNav: MenuItem[] = [
  { label: "Dashboard", icon: Dashboard, path: "/admin/dashboard" },
];

const moderationNav: MenuItem[] = [
  { label: "Posts", icon: Article, path: "/admin/posts" },
  { label: "Reports", icon: Flag, path: "/admin/reports" },
  { label: "Audit Logs", icon: History, path: "/admin/audit-logs" },
];

const managementNav: MenuItem[] = [
  { label: "Templates", icon: Style, path: "/admin/templates" },
  { label: "Categories", icon: Category, path: "/admin/categories" },
  { label: "Users", icon: ManageAccounts, path: "/admin/users" },
];

function NavSection({
  title,
  items,
  sidebarOpen,
  locationPath,
  onNavigate,
}: {
  title: string;
  items: MenuItem[];
  sidebarOpen: boolean;
  locationPath: string;
  onNavigate: (path: string) => void;
}) {
  const theme = useTheme();

  return (
    <Box sx={{ mb: 1.5 }}>
      {sidebarOpen && (
        <Typography
          variant="overline"
          sx={{
            display: "block",
            px: 1.75,
            mb: 1,
            color: "text.disabled",
            fontSize: "0.6875rem",
            letterSpacing: 1,
          }}
        >
          {title}
        </Typography>
      )}
      {items.map((item) => {
        const isActive = locationPath === item.path;
        const Icon = item.icon;
        const navBox = (
          <Box
            key={item.path}
            onClick={() => onNavigate(item.path)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: sidebarOpen ? 1.5 : 0,
              justifyContent: sidebarOpen ? "flex-start" : "center",
              px: sidebarOpen ? 1.75 : 0,
              py: 1.1,
              mb: 0.5,
              borderRadius: 2,
              cursor: "pointer",
              position: "relative",
              color: isActive ? theme.palette.primary.main : "text.secondary",
              bgcolor: isActive ? alpha(theme.palette.primary.main, 0.1) : "transparent",
              fontWeight: isActive ? 600 : 500,
              border: isActive
                ? `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
                : "1px solid transparent",
              transition: "all 0.25s ease",
              "&:hover": {
                bgcolor: isActive
                  ? alpha(theme.palette.primary.main, 0.14)
                  : alpha(theme.palette.primary.main, 0.06),
                color: isActive ? theme.palette.primary.main : "text.primary",
                transform: sidebarOpen ? "translateX(2px)" : "none",
              },
              ...(isActive &&
                sidebarOpen && {
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 3,
                    height: "55%",
                    borderRadius: "0 3px 3px 0",
                    bgcolor: theme.palette.primary.main,
                  },
                }),
            }}
          >
            <Icon sx={{ fontSize: 20, flexShrink: 0 }} />
            {sidebarOpen && (
              <Typography variant="body2" sx={{ fontWeight: "inherit", fontSize: "0.8125rem" }}>
                {item.label}
              </Typography>
            )}
          </Box>
        );

        if (!sidebarOpen) {
          return (
            <Tooltip key={item.path} title={item.label} placement="right" arrow>
              {navBox}
            </Tooltip>
          );
        }
        return navBox;
      })}
    </Box>
  );
}

export default function AdminLayout() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useThemeMode();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const handleResize = () => setSidebarOpen(window.innerWidth >= 1024);
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <CssBaseline />

      {/* Sidebar */}
      <Box
        sx={{
          width: sidebarOpen ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
          flexShrink: 0,
          position: "fixed",
          left: 0,
          top: 0,
          height: "100vh",
          zIndex: 1200,
          transition: theme.transitions.create("width", { duration: 250 }),
        }}
      >
        <Box
          sx={{
            width: sidebarOpen ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            bgcolor: alpha(theme.palette.background.paper, 0.88),
            backdropFilter: "blur(16px)",
            borderRight: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              height: 64,
              px: sidebarOpen ? 2 : 0,
              display: "flex",
              alignItems: "center",
              justifyContent: sidebarOpen ? "space-between" : "center",
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            }}
          >
            {sidebarOpen && (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Logo size={26} showText={false} />
                <Box>
                  <Typography variant="subtitle2" fontWeight={800} lineHeight={1.2}>
                    CMS Admin
                  </Typography>
                  <Chip
                    label="Admin"
                    size="small"
                    icon={<Shield sx={{ fontSize: "12px !important" }} />}
                    sx={{
                      height: 18,
                      fontSize: "0.6rem",
                      fontWeight: 700,
                      mt: 0.25,
                      bgcolor: alpha(theme.palette.primary.main, 0.12),
                      color: "primary.main",
                    }}
                  />
                </Box>
              </Box>
            )}
            <Box
              onClick={() => setSidebarOpen(!sidebarOpen)}
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "text.secondary",
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: "primary.main",
                },
              }}
            >
              {sidebarOpen ? <ChevronLeft sx={{ fontSize: 18 }} /> : <ChevronRight sx={{ fontSize: 18 }} />}
            </Box>
          </Box>

          {/* Nav */}
          <Box sx={{ flex: 1, overflowY: "auto", py: 2, px: sidebarOpen ? 1.5 : 1 }}>
            <NavSection
              title="Overview"
              items={overviewNav}
              sidebarOpen={sidebarOpen}
              locationPath={location.pathname}
              onNavigate={navigate}
            />
            <NavSection
              title="Moderation"
              items={moderationNav}
              sidebarOpen={sidebarOpen}
              locationPath={location.pathname}
              onNavigate={navigate}
            />
            <NavSection
              title="Management"
              items={managementNav}
              sidebarOpen={sidebarOpen}
              locationPath={location.pathname}
              onNavigate={navigate}
            />
          </Box>

          {/* Footer */}
          <Box sx={{ p: 1.5, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
            <Tooltip title={!sidebarOpen ? (darkMode ? "Light Mode" : "Dark Mode") : ""} placement="right">
              <Box
                onClick={toggleTheme}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  gap: sidebarOpen ? 1.5 : 0,
                  px: sidebarOpen ? 1.5 : 0,
                  py: 1,
                  borderRadius: 2,
                  cursor: "pointer",
                  color: "text.secondary",
                  mb: 0.5,
                  "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.06), color: "text.primary" },
                }}
              >
                {darkMode ? <LightMode sx={{ fontSize: 20 }} /> : <DarkMode sx={{ fontSize: 20 }} />}
                {sidebarOpen && (
                  <Typography variant="body2" fontWeight={500} fontSize="0.8125rem">
                    {darkMode ? "Light Mode" : "Dark Mode"}
                  </Typography>
                )}
              </Box>
            </Tooltip>

            <Tooltip title={!sidebarOpen ? "Sign Out" : ""} placement="right">
              <Box
                onClick={handleLogout}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: sidebarOpen ? "flex-start" : "center",
                  gap: sidebarOpen ? 1.5 : 0,
                  px: sidebarOpen ? 1.5 : 0,
                  py: 1,
                  borderRadius: 2,
                  cursor: "pointer",
                  color: "text.secondary",
                  mb: 1,
                  "&:hover": { bgcolor: alpha(theme.palette.error.main, 0.08), color: "error.main" },
                }}
              >
                <Logout sx={{ fontSize: 20 }} />
                {sidebarOpen && (
                  <Typography variant="body2" fontWeight={500} fontSize="0.8125rem">
                    Sign Out
                  </Typography>
                )}
              </Box>
            </Tooltip>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: sidebarOpen ? 1.5 : 0,
                justifyContent: sidebarOpen ? "flex-start" : "center",
                px: sidebarOpen ? 1.5 : 0,
                py: 1.25,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.06),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
              }}
            >
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: theme.customGradients.primary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {user?.profile?.name?.charAt(0)?.toUpperCase() || "A"}
              </Box>
              {sidebarOpen && (
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} fontSize="0.8125rem" noWrap>
                    {user?.profile?.name || "Admin"}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" textTransform="capitalize">
                    {user?.role || "admin"}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Main */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          ml: sidebarOpen ? `${DRAWER_WIDTH}px` : `${DRAWER_WIDTH_COLLAPSED}px`,
          transition: theme.transitions.create("margin-left", { duration: 250 }),
          minHeight: "100vh",
        }}
      >
        <Box
          sx={{
            p: { xs: 2, sm: 3, md: 4 },
            maxWidth: 1400,
            mx: "auto",
            width: "100%",
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
