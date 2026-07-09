import {
  Box,
  Container,
  Grid,
  useTheme,
  alpha,
  Typography,
} from "@mui/material";

import { motion } from "framer-motion";
import { TrendingUp, Group, Folder, CloudDone } from "@mui/icons-material";

const metrics = [
  {
    value: "50K+",
    label: "Content Published",
    description: "Articles and posts created",
    icon: <TrendingUp />,
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  {
    value: "10K+",
    label: "Active Authors",
    description: "Professional content creators",
    icon: <Group />,
    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  },
  {
    value: "200+",
    label: "Categories",
    description: "Organized content types",
    icon: <Folder />,
    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  },
  {
    value: "99.9%",
    label: "Uptime",
    description: "Enterprise-grade reliability",
    icon: <CloudDone />,
    gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  },
];

export default function TrustMetrics() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        position: "relative",
        overflow: "hidden",
        background: theme.customGradients.primary,
      }}
    >
      {theme.palette.mode === "light" && (
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `radial-gradient(circle at 30% 50%, ${alpha("#fff", 0.1)} 0%, transparent 50%),
                         radial-gradient(circle at 70% 50%, ${alpha("#fff", 0.08)} 0%, transparent 40%)`,
          }}
        />
      )}

      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Grid container spacing={3}>
          {metrics.map((metric, index) => (
            <Grid key={metric.label} size={{ xs: 6, md: 3 }}>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                whileHover={{ y: -8 }}
              >
                <Box
                  sx={{
                    p: { xs: 3, md: 4 },
                    borderRadius: 4,
                    textAlign: "center",
                    background: alpha("#fff", 0.1),
                    backdropFilter: "blur(20px)",
                    border: `1px solid ${alpha("#fff", 0.2)}`,
                    transition: "all 0.3s ease",
                    "&:hover": {
                      background: alpha("#fff", 0.15),
                      boxShadow: `0 12px 40px ${alpha("#000", 0.2)}`,
                    },
                  }}
                >
                  <Box
                    sx={{
                      mb: 2,
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: 3,
                        background: alpha("#fff", 0.15),
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        "& svg": {
                          fontSize: 28,
                          color: "#fff",
                        },
                      }}
                    >
                      {metric.icon}
                    </Box>
                  </Box>

                  <Typography
                    variant="h3"
                    sx={{
                      fontWeight: 900,
                      fontSize: { xs: "2rem", md: "2.5rem" },
                      background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.8) 100%)",
                      backgroundClip: "text",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      mb: 0.5,
                    }}
                  >
                    {metric.value}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 700,
                      color: "#fff",
                      mb: 0.5,
                      fontSize: "1rem",
                    }}
                  >
                    {metric.label}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: alpha("#fff", 0.8),
                      fontSize: "0.85rem",
                    }}
                  >
                    {metric.description}
                  </Typography>
                </Box>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}