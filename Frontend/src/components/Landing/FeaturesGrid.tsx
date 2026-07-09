import {
  Container,
  Grid,
  Box,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";

import { AutoAwesome } from "@mui/icons-material";

import { motion } from "framer-motion";

const features = [
  {
    title: "Visual Content Builder",
    description: "Intuitive drag-and-drop editor with real-time preview and responsive layouts.",
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    emoji: "🎨",
  },
  {
    title: "Smart Draft Workflow",
    description: "Auto-save drafts, version history, and seamless publishing workflow.",
    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    emoji: "📝",
  },
  {
    title: "Media Asset Manager",
    description: "Centralized cloud storage with CDN integration and auto-optimization.",
    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    emoji: "🖼️",
  },
  {
    title: "Advanced Organization",
    description: "Flexible categories, tags, and custom taxonomies for content management.",
    gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    emoji: "📁",
  },
  {
    title: "Real-time Notifications",
    description: "Instant collaboration alerts and activity tracking for teams.",
    gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    emoji: "🔔",
  },
  {
    title: "Enterprise Security",
    description: "Role-based access control, audit logs, and secure authentication.",
    gradient: "linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)",
    emoji: "🔐",
  },
];

export default function FeaturesGrid() {
  const theme = useTheme();

  return (
    <Box
      id="features"
      sx={{
        py: { xs: 8, md: 12 },
        position: "relative",
        overflow: "hidden",
        background: theme.palette.mode === "dark"
          ? `linear-gradient(180deg, ${alpha("#111827", 0)} 0%, ${alpha("#111827", 0.5)} 100%)`
          : `linear-gradient(180deg, ${alpha("#fafbfc", 0)} 0%, ${alpha("#eef2ff", 0.5)} 100%)`,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: "10%",
          right: "5%",
          width: 400,
          height: 400,
          borderRadius: "50%",
          background: alpha("#2563eb", 0.02),
          filter: "blur(60px)",
        }}
      />

      <Container maxWidth="xl" sx={{ position: "relative", zIndex: 1 }}>
        <Box sx={{ mb: 8, textAlign: "center" }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                px: 2.5,
                py: 0.75,
                borderRadius: 100,
                background: alpha("#2563eb", 0.08),
                border: `1px solid ${alpha("#2563eb", 0.15)}`,
                mb: 2,
              }}
            >
              <AutoAwesome sx={{ fontSize: 16, color: "primary.main" }} />
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "0.7rem",
                  letterSpacing: 1.5,
                  background: theme.customGradients.primary,
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  textTransform: "uppercase",
                }}
              >
                POWERFUL FEATURES
              </Typography>
            </Box>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Typography
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                fontWeight: 800,
                textAlign: "center",
                letterSpacing: "-0.02em",
                background: theme.palette.mode === "dark"
                  ? "linear-gradient(135deg, #fff 0%, #a5b4fc 100%)"
                  : "linear-gradient(135deg, #1a1a2e 0%, #6366f1 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Everything You Need
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Typography
              sx={(t) => ({
                maxWidth: 600,
                fontSize: { xs: "1rem", md: "1.125rem" },
                lineHeight: 1.7,
                textAlign: "center",
                color: t.palette.text.secondary,
                margin: "0 auto",
              })}
            >
              Powerful tools designed to streamline your content workflow
              and boost team productivity.
            </Typography>
          </motion.div>
        </Box>

        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid key={feature.title} size={{ xs: 12, md: 6, lg: 4 }}>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.5 }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
              >
                <Box
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 4,
                    height: "100%",
                    background: theme.palette.mode === "dark"
                      ? alpha("#111827", 0.6)
                      : alpha("#ffffff", 0.9),
                    border: `1px solid ${alpha(
                      theme.palette.mode === "dark" ? "#fff" : "#000",
                      0.06
                    )}`,
                    backdropFilter: "blur(20px)",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: `0 12px 40px ${alpha(
                        theme.palette.primary.main,
                        0.15
                      )}`,
                      border: `1px solid ${alpha(
                        theme.palette.primary.main,
                        0.2
                      )}`,
                    },
                  }}
                >
                  <Stack spacing={2}>
                    <Box
                      sx={{
                        fontSize: "3rem",
                        lineHeight: 1,
                      }}
                    >
                      {feature.emoji}
                    </Box>

                    <Typography
                      variant="h5"
                      fontWeight={700}
                      sx={{
                        fontSize: "1.25rem",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {feature.title}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.7,
                        fontSize: "0.95rem",
                      }}
                    >
                      {feature.description}
                    </Typography>

                    <Box sx={{ pt: 1 }}>
                      <Box
                        sx={{
                          height: 3,
                          borderRadius: 2,
                          background: feature.gradient,
                          opacity: 0.7,
                          maxWidth: 60,
                        }}
                      />
                    </Box>
                  </Stack>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}