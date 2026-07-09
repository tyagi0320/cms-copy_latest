import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardContent,
  alpha,
  useTheme,
  Skeleton,
  Grid,
  Button,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  People,
  Article,
  Flag,
  History,
  AdminPanelSettings,
  ArrowForward,
  Refresh,
  PersonAdd,
} from "@mui/icons-material";
import { adminService } from "../../services/adminService";
import type { DashboardStats } from "../../types/admin.types";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import PageIntro from "../../components/ui/PageIntro";
import { Shield } from "@mui/icons-material";
import { colors } from "../../theme/tokens";

export default function AdminDashboardPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getDashboardStats();
      console.log("[Dashboard] Stats loaded:", data);
      setStats(data);
    } catch (error) {
      console.error("[Dashboard] Failed to load stats:", error);
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const statCards = [
    {
      title: "Total Users",
      value: stats?.totalUsers ?? "–",
      icon: People,
      accent: colors.dark.accent.teal,
      path: "/admin/users",
    },
    {
      title: "Total Authors",
      value: stats?.totalAuthors ?? "–",
      icon: PersonAdd,
      accent: colors.dark.accent.emerald,
      path: "/admin/users",
    },
    {
      title: "Total Posts",
      value: stats?.totalPosts ?? "–",
      icon: Article,
      accent: colors.dark.accent.violet,
      path: "/admin/posts",
    },
    {
      title: "Active Posts",
      value: stats?.activePosts ?? "–",
      icon: Article,
      accent: colors.dark.accent.blue,
      path: "/admin/posts",
    },
    {
      title: "Pending Reports",
      value: stats?.pendingReports ?? "–",
      icon: Flag,
      accent: colors.dark.accent.amber,
      path: "/admin/reports",
    },
    {
      title: "Audit Logs",
      value: stats?.totalAuditLogs ?? "–",
      icon: History,
      accent: colors.dark.accent.cyan,
      path: "/admin/audit-logs",
    },
  ];

  const quickActions = [
    { label: "Manage Posts", path: "/admin/posts" },
    { label: "Review Reports", path: "/admin/reports" },
    { label: "User Management", path: "/admin/users" },
    { label: "Audit Logs", path: "/admin/audit-logs" },
  ];

  return (
    <Box>
      <PageHeader
        title="Dashboard"
        subtitle="System overview"
        action={
          <Tooltip title="Refresh stats">
            <IconButton onClick={() => loadStats()} disabled={loading}>
              <Refresh sx={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        }
      />

      <PageIntro icon={<Shield sx={{ fontSize: 22 }} />}>
      Monitor platform health at a glance. 
      Jump to any section using the stat cards or quick actions below.
      </PageIntro>

      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {statCards.map((stat) => (
          <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={stat.title}>
            {loading ? (
              <Skeleton variant="rounded" height={120} sx={{ borderRadius: 3 }} />
            ) : (
              <StatCard
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                accent={stat.accent}
                onClick={() => navigate(stat.path)}
              />
            )}
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent sx={{ p: 3.5 }}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2.5 }}>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 3,
                    background: theme.customGradients.primary,
                    color: "#fff",
                    display: "flex",
                  }}
                >
                  <AdminPanelSettings sx={{ fontSize: 28 }} />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    Welcome to Admin Panel
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7, mb: 2.5 }}>
                    Manage content, moderate posts, review reports, and monitor
                    system activity from one central dashboard.
                  </Typography>
                  <Button
                    variant="contained"
                    size="small"
                    endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                    onClick={() => navigate("/admin/posts")}
                  >
                    View All Posts
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ borderRadius: 3, height: "100%" }}>
            <CardContent sx={{ p: 3.5 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                Quick Actions
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {quickActions.map((action) => (
                  <Button
                    key={action.path}
                    variant="outlined"
                    fullWidth
                    onClick={() => navigate(action.path)}
                    sx={{
                      justifyContent: "space-between",
                      py: 1.25,
                      borderColor: alpha(theme.palette.divider, 0.8),
                      "&:hover": {
                        borderColor: theme.palette.primary.main,
                        bgcolor: alpha(theme.palette.primary.main, 0.06),
                      },
                    }}
                  >
                    {action.label}
                    <ArrowForward sx={{ fontSize: 16, opacity: 0.5 }} />
                  </Button>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
