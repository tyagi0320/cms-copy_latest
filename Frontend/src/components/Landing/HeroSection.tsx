import {
  Box,
  Button,
  Container,
  Grid,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useRef } from "react";
import {
  ArrowForward,
  AutoAwesome,
  RocketLaunch,
  EditNote,
  PermMedia,
  NotificationsActive,
  Psychology,
} from "@mui/icons-material";
import DashboardMockup from "./DashboardMockup";
import Logo from "../ui/Logo";

const features = [
  { label: "Visual Editor", icon: EditNote, desc: "Drag & drop blocks" },
  { label: "Media Cloud", icon: PermMedia, desc: "Centralized assets" },
  { label: "Live Alerts", icon: NotificationsActive, desc: "Real-time updates" },
  { label: "AI Insights", icon: Psychology, desc: "Smart summaries" },
];

export default function HeroSection() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const sectionRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 20 });
  const orbX = useTransform(springX, [-1, 1], [-24, 24]);
  const orbY = useTransform(springY, [-1, 1], [-18, 18]);
  const orbX2 = useTransform(springX, [-1, 1], [16, -16]);
  const orbY2 = useTransform(springY, [-1, 1], [12, -12]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    mouseX.set(x);
    mouseY.set(y);
  };

  return (
    <Box
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      sx={{
        position: "relative",
        overflow: "hidden",
        minHeight: { md: "90vh" },
        display: "flex",
        alignItems: "center",
        background: isDark ? theme.customGradients.hero : theme.customGradients.heroLight,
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

      {/* Interactive floating orbs */}
      <motion.div style={{ x: orbX, y: orbY, position: "absolute", top: "12%", left: "8%", pointerEvents: "none" }}>
        <Box
          sx={{
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: alpha(theme.palette.primary.main, 0.15),
            filter: "blur(60px)",
          }}
        />
      </motion.div>
      <motion.div
        style={{
          x: orbX2,
          y: orbY2,
          position: "absolute",
          top: "50%",
          right: "5%",
          pointerEvents: "none",
        }}
      >
        <Box
          sx={{
            width: 200,
            height: 200,
            borderRadius: "50%",
            background: alpha(theme.palette.secondary.main, 0.12),
            filter: "blur(50px)",
          }}
        />
      </motion.div>

      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1, py: { xs: 10, md: 8 } }}>
        <Grid container spacing={{ xs: 5, lg: 6 }} alignItems="center">
          <Grid size={{ xs: 12, lg: 6 }}>
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
            >
              <Stack spacing={4}>
                <Box sx={{ display: { xs: "flex", lg: "none" }, justifyContent: "center" }}>
                  <Logo size={36} />
                </Box>

                <motion.div whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 400 }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 1,
                      px: 2,
                      py: 0.75,
                      borderRadius: 100,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                      cursor: "default",
                    }}
                  >
                    <AutoAwesome sx={{ fontSize: 15, color: "primary.main" }} />
                    <Typography variant="caption" fontWeight={700} color="primary.main">
                      AI-POWERED CONTENT PLATFORM
                    </Typography>
                  </Box>
                </motion.div>

                <Typography
                  component="h1"
                  sx={{
                    fontSize: { xs: "2.5rem", sm: "3rem", lg: "3.5rem" },
                    fontWeight: 800,
                    lineHeight: 1.1,
                    letterSpacing: "-0.04em",
                    color: "text.primary",
                  }}
                >
                  Publish content
                  <br />
                  that{" "}
                  <Box
                    component="span"
                    sx={{
                      background: theme.customGradients.primary,
                      backgroundClip: "text",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    inspires
                  </Box>
                </Typography>

                <Typography
                  sx={{
                    maxWidth: 480,
                    lineHeight: 1.85,
                    fontSize: "1.0625rem",
                    color: "text.secondary",
                  }}
                >
                  A calm, focused workspace for writers and teams. Build posts visually,
                  manage media effortlessly, and ship faster with AI-assisted tools.
                </Typography>

                {/* Interactive feature pills */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 1fr)",
                    gap: 1.5,
                    maxWidth: 420,
                  }}
                >
                  {features.map((f, i) => {
                    const Icon = f.icon;
                    return (
                      <motion.div
                        key={f.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.08 }}
                        whileHover={{ y: -3, transition: { duration: 0.2 } }}
                      >
                        <Box
                          sx={{
                            p: 1.75,
                            borderRadius: 2.5,
                            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                            bgcolor: alpha(theme.palette.background.paper, isDark ? 0.4 : 0.7),
                            backdropFilter: "blur(8px)",
                            cursor: "default",
                            transition: "border-color 0.25s, box-shadow 0.25s",
                            "&:hover": {
                              borderColor: alpha(theme.palette.primary.main, 0.35),
                              boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.08)}`,
                            },
                          }}
                        >
                          <Icon sx={{ fontSize: 20, color: "primary.main", mb: 0.75 }} />
                          <Typography variant="subtitle2" fontWeight={700} sx={{ fontSize: "0.8125rem" }}>
                            {f.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {f.desc}
                          </Typography>
                        </Box>
                      </motion.div>
                    );
                  })}
                </Box>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="large"
                      variant="contained"
                      onClick={() => navigate("/auth/register")}
                      endIcon={<RocketLaunch />}
                      sx={{ px: 3.5, py: 1.4, borderRadius: 3, fontWeight: 700 }}
                    >
                      Get Started Free
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="large"
                      variant="outlined"
                      onClick={() => navigate("/auth/login")}
                      endIcon={<ArrowForward />}
                      sx={{ px: 3.5, py: 1.4, borderRadius: 3 }}
                    >
                      Sign In
                    </Button>
                  </motion.div>
                </Stack>
              </Stack>
            </motion.div>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              whileHover={{ scale: 1.01 }}
            >
              <Box
                sx={{
                  position: "relative",
                  p: { xs: 0, md: 2 },
                  "&::before": {
                    content: '""',
                    position: "absolute",
                    inset: 0,
                    background: theme.customGradients.primary,
                    opacity: 0.08,
                    borderRadius: 5,
                    filter: "blur(48px)",
                  },
                }}
              >
                <Box
                  sx={{
                    position: "relative",
                    borderRadius: 4,
                    p: 0.5,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.4)}, ${alpha(theme.palette.secondary.main, 0.2)})`,
                  }}
                >
                  <Box sx={{ borderRadius: 3.5, overflow: "hidden", bgcolor: "background.paper" }}>
                    <DashboardMockup />
                  </Box>
                </Box>
              </Box>
            </motion.div>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
