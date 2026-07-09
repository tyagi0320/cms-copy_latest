import { Box, alpha, useTheme, Typography, Tooltip } from "@mui/material";
import {
  DashboardCustomize,
  Article,
  EditNote,
  Public,
  Category,
  PermMedia,
  Notifications,
  Person,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import Logo from "../ui/Logo";

interface SidebarProps {
  open: boolean;
  onToggle: () => void;
}

const drawerWidth = 260;
const collapsedWidth = 72;

const mainNav = [
  { label: "Workspace", icon: DashboardCustomize, path: "/app/workspace" },
  { label: "My Content", icon: Article, path: "/app/my-content" },
  { label: "My Drafts", icon: EditNote, path: "/app/drafts" },
  { label: "Feed", icon: Public, path: "/app/feed" },
];

const secondaryNav = [
  { label: "Discover", icon: Category, path: "/app/categories" },
  { label: "Media Library", icon: PermMedia, path: "/app/media" },
  {
    label: "Notifications",
    icon: Notifications,
    path: "/app/notifications",
    showBadge: true,
  },
];

const accountNav = [
  { label: "Profile", icon: Person, path: "/app/profile" },
  { label: "Settings", icon: Settings, path: "/app/settings" },
];

function NavItem({
  item,
  open,
  active,
  unreadCount,
}: {
  item: (typeof mainNav)[0] & { showBadge?: boolean };
  open: boolean;
  active: boolean;
  unreadCount: number;
}) {
  const theme = useTheme();
  const Icon = item.icon;

  const content = (
    <Box
      component={Link}
      to={item.path}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: open ? 1.5 : 0,
        justifyContent: open ? "flex-start" : "center",
        px: open ? 1.75 : 0,
        py: 1.1,
        mb: 0.5,
        borderRadius: 2,
        textDecoration: "none",
        color: active ? theme.palette.primary.main : "text.secondary",
        bgcolor: active ? alpha(theme.palette.primary.main, 0.1) : "transparent",
        fontWeight: active ? 600 : 500,
        fontSize: "0.8125rem",
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        border: active
          ? `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
          : "1px solid transparent",
        "&:hover": {
          bgcolor: active
            ? alpha(theme.palette.primary.main, 0.14)
            : alpha(theme.palette.primary.main, 0.06),
          color: active ? theme.palette.primary.main : "text.primary",
          transform: open ? "translateX(2px)" : "none",
        },
        ...(active &&
          open && {
            "&::before": {
              content: '""',
              position: "absolute",
              left: 0,
              top: "50%",
              transform: "translateY(-50%)",
              width: 3,
              height: "60%",
              borderRadius: "0 3px 3px 0",
              bgcolor: theme.palette.primary.main,
            },
          }),
      }}
    >
      <Box sx={{ position: "relative", display: "flex", alignItems: "center" }}>
        <Icon sx={{ fontSize: 20 }} />
        {item.showBadge && unreadCount > 0 && (
          <Box
            sx={{
              position: "absolute",
              top: -4,
              right: -4,
              minWidth: 16,
              height: 16,
              borderRadius: "8px",
              bgcolor: theme.palette.error.main,
              color: "#fff",
              fontSize: "0.625rem",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              px: 0.5,
              border: `2px solid ${theme.palette.background.paper}`,
            }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </Box>
        )}
      </Box>
      {open && <Box sx={{ whiteSpace: "nowrap", overflow: "hidden" }}>{item.label}</Box>}
    </Box>
  );

  if (!open) {
    return (
      <Tooltip title={item.label} placement="right" arrow>
        {content}
      </Tooltip>
    );
  }

  return content;
}

function NavSection({
  title,
  items,
  open,
  isActive,
  unreadCount,
}: {
  title: string;
  items: typeof mainNav;
  open: boolean;
  isActive: (path: string) => boolean;
  unreadCount: number;
}) {
  return (
    <Box sx={{ mb: 1 }}>
      {open && (
        <Typography
          variant="overline"
          sx={{
            display: "block",
            px: 1.75,
            mb: 1,
            color: "text.disabled",
            fontSize: "0.6875rem",
          }}
        >
          {title}
        </Typography>
      )}
      {items.map((item) => (
        <NavItem
          key={item.path}
          item={item}
          open={open}
          active={isActive(item.path)}
          unreadCount={unreadCount}
        />
      ))}
    </Box>
  );
}

export default function Sidebar({ open, onToggle }: SidebarProps) {
  const location = useLocation();
  const theme = useTheme();
  const { unreadCount } = useNotifications();
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <Box
      sx={{
        width: open ? drawerWidth : collapsedWidth,
        flexShrink: 0,
        position: "fixed",
        top: 0,
        left: 0,
        height: "100vh",
        zIndex: 1200,
        transition: theme.transitions.create("width", {
          easing: theme.transitions.easing.sharp,
          duration: 250,
        }),
      }}
    >
      <Box
        sx={{
          width: open ? drawerWidth : collapsedWidth,
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          bgcolor: alpha(theme.palette.background.paper, 0.85),
          backdropFilter: "blur(12px)",
          borderRight: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          transition: theme.transitions.create("width", {
            easing: theme.transitions.easing.sharp,
            duration: 250,
          }),
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            height: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: open ? "space-between" : "center",
            px: open ? 2 : 0,
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          }}
        >
          {open && (
            <Box component={Link} to="/app/workspace" sx={{ textDecoration: "none" }}>
              <Logo size={26} />
            </Box>
          )}
          <Box
            onClick={onToggle}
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
              transition: "all 0.25s ease",
              "&:hover": {
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: "primary.main",
                borderColor: alpha(theme.palette.primary.main, 0.3),
              },
            }}
          >
            {open ? (
              <ChevronLeft sx={{ fontSize: 18 }} />
            ) : (
              <ChevronRight sx={{ fontSize: 18 }} />
            )}
          </Box>
        </Box>

        {/* Navigation */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
            py: 2,
            px: open ? 1.5 : 1,
          }}
        >
          <NavSection
            title="Content"
            items={mainNav}
            open={open}
            isActive={isActive}
            unreadCount={unreadCount}
          />
          <NavSection
            title="Library"
            items={secondaryNav}
            open={open}
            isActive={isActive}
            unreadCount={unreadCount}
          />
          <NavSection
            title="Account"
            items={accountNav}
            open={open}
            isActive={isActive}
            unreadCount={unreadCount}
          />
        </Box>
      </Box>
    </Box>
  );
}

export { drawerWidth, collapsedWidth };
