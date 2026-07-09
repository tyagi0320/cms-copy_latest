import { Box, Paper, Typography, useTheme, alpha } from "@mui/material";
import {
  AutoAwesome,
  Groups,
  PermMedia,
  TrendingUp,
  Speed,
} from "@mui/icons-material";
import { Outlet } from "react-router-dom";
import { motion } from "framer-motion";
import ThemeToggle from "../theme/ThemeToggle";
import Logo from "../components/ui/Logo";

const ORB_CONFIG = [
  { size: 280, top: "15%", left: "10%" },
  { size: 200, top: "55%", left: "45%" },
  { size: 320, top: "70%", left: "65%" },
];

const features = [
  {
    title: "Visual Content Builder",
    description: "Drag-and-drop editor with real-time preview for stunning posts",
    icon: AutoAwesome,
  },
  {
    title: "Content Discovery",
    description: "Explore posts by category, tag, or search across the community",
    icon: Groups,
  },
  {
    title: "Media Management",
    description: "Organize images and videos with cloud storage integration",
    icon: PermMedia,
  },
];

const stats = [
  { label: "Authors", value: "Growing", icon: TrendingUp },
  { label: "Platform", value: "Always On", icon: Speed },
];

export default function AuthLayout() {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        bgcolor: "background.default",
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          flex: 1,
          display: { xs: "none", lg: "flex" },
          flexDirection: "column",
          position: "relative",
          background: theme.customGradients.hero,
          color: isDark ? "#fff" : theme.palette.text.primary,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            background: theme.customGradients.mesh,
            pointerEvents: "none",
          }}
        />

        {ORB_CONFIG.map((orb, i) => (
          <Box
            key={i}
            sx={{
              position: "absolute",
              width: orb.size,
              height: orb.size,
              borderRadius: "50%",
              background: alpha(isDark ? "#6366F1" : "#818CF8", 0.08),
              top: orb.top,
              left: orb.left,
              animation: `pulse-glow ${8 + i * 2}s ease-in-out infinite ${i * 2}s`,
              filter: "blur(40px)",
            }}
          />
        ))}

        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            px: { lg: 6, xl: 10 },
            py: 6,
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Box sx={{ mb: 5 }}>
              <Logo size={40} />
            </Box>

            <Typography
              variant="overline"
              sx={{ letterSpacing: 3, mb: 2, display: "block", opacity: 0.7 }}
            >
              Content Management System
            </Typography>

            <Typography
              variant="h2"
              fontWeight={800}
              sx={{
                mb: 2.5,
                fontSize: { lg: "2.75rem", xl: "3.25rem" },
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
              }}
            >
              Create remarkable
              <br />
              digital experiences
            </Typography>

            <Typography
              variant="body1"
              sx={{
                maxWidth: 440,
                mb: 5,
                opacity: 0.75,
                lineHeight: 1.75,
                fontSize: "1.0625rem",
              }}
            >
              Create, publish, and discover content with an intuitive platform built for modern creators.
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mb: 6 }}>
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + index * 0.1, duration: 0.5 }}
                  >
                    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2.5,
                          background: alpha(isDark ? "#fff" : "#6366F1", isDark ? 0.08 : 0.1),
                          border: `1px solid ${alpha(isDark ? "#fff" : "#6366F1", 0.15)}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon sx={{ fontSize: 22, color: isDark ? "#818CF8" : "#6366F1" }} />
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 0.25 }}>
                          {feature.title}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.65, maxWidth: 320 }}>
                          {feature.description}
                        </Typography>
                      </Box>
                    </Box>
                  </motion.div>
                );
              })}
            </Box>

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Box
                    key={stat.label}
                    sx={{
                      px: 3,
                      py: 2,
                      borderRadius: 3,
                      background: alpha(isDark ? "#fff" : "#000", isDark ? 0.05 : 0.03),
                      border: `1px solid ${alpha(isDark ? "#fff" : "#000", 0.08)}`,
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
                      <Icon sx={{ fontSize: 16, opacity: 0.6 }} />
                      <Typography variant="caption" sx={{ opacity: 0.6 }}>
                        {stat.label}
                      </Typography>
                    </Box>
                    <Typography variant="h5" fontWeight={800}>
                      {stat.value}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </motion.div>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          p: { xs: 3, md: 5 },
          position: "relative",
          minWidth: 0,
          width: { xs: "100%", lg: "auto" },
        }}
      >
        <Box sx={{ position: "absolute", top: 20, right: 20, zIndex: 2 }}>
          <ThemeToggle />
        </Box>

        <Box
          sx={{
            position: "absolute",
            top: 20,
            left: 20,
            display: { xs: "flex", lg: "none" },
            zIndex: 2,
          }}
        >
          <Logo size={28} />
        </Box>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ width: "100%", maxWidth: 440 }}
        >
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              p: { xs: 3.5, md: 4.5 },
              borderRadius: 4,
              bgcolor: alpha(theme.palette.background.paper, 0.9),
              backdropFilter: "blur(20px)",
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              boxShadow: isDark
                ? "0 8px 32px rgba(0,0,0,0.3)"
                : "0 8px 32px rgba(0,0,0,0.06)",
            }}
          >
            <Outlet />
          </Paper>
        </motion.div>
      </Box>
    </Box>
  );
}
