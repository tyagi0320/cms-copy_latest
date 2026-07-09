import {
  Box,
  Container,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";

import { motion } from "framer-motion";
import { Create, Save, RateReview, Publish, ArrowForward } from "@mui/icons-material";

const steps = [
  {
    title: "Create Content",
    description: "Use our intuitive drag-and-drop editor",
    icon: <Create />,
    gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  },
  {
    title: "Save Draft",
    description: "Auto-save keeps your work safe",
    icon: <Save />,
    gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  },
  {
    title: "Review",
    description: "Collaborate and get feedback",
    icon: <RateReview />,
    gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
  },
  {
    title: "Publish",
    description: "Go live with one click",
    icon: <Publish />,
    gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
  },
];

export default function WorkflowSection() {
  const theme = useTheme();

  return (
    <Box
      id="workflow"
      sx={{
        py: { xs: 8, md: 12 },
        position: "relative",
        overflow: "hidden",
        background: theme.palette.mode === "dark"
          ? alpha("#111827", 0.4)
          : alpha("#fafbfc", 0.6),
      }}
    >
      <Container maxWidth="lg">
        <Stack spacing={2} alignItems="center" mb={8}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Typography
              variant="h2"
              fontWeight={800}
              textAlign="center"
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                background: theme.palette.mode === "dark"
                  ? "linear-gradient(135deg, #fff 0%, #a5b4fc 100%)"
                  : "linear-gradient(135deg, #1a1a2e 0%, #6366f1 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Simple Workflow
            </Typography>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            viewport={{ once: true }}
          >
            <Typography
              variant="h6"
              color="text.secondary"
              textAlign="center"
              sx={{ maxWidth: 500 }}
            >
              From idea to publication in four simple steps
            </Typography>
          </motion.div>
        </Stack>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 3,
            justifyContent: "center",
            position: "relative",
          }}
        >
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15, duration: 0.5 }}
              viewport={{ once: true }}
              style={{ flex: 1, maxWidth: 280 }}
            >
              <Box
                sx={{
                  position: "relative",
                  p: { xs: 3, md: 4 },
                  borderRadius: 4,
                  background: theme.palette.mode === "dark"
                    ? alpha("#111827", 0.8)
                    : alpha("#fff", 0.9),
                  border: `1px solid ${alpha(
                    theme.palette.mode === "dark" ? "#fff" : "#000",
                    0.06
                  )}`,
                  backdropFilter: "blur(20px)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: `0 12px 40px ${alpha("#2563eb", 0.15)}`,
                    border: `1px solid ${alpha("#2563eb", 0.2)}`,
                  },
                }}
              >
                <Stack spacing={2} alignItems="center" textAlign="center">
                  <Box
                    sx={{
                      width: 80,
                      height: 80,
                      borderRadius: 3,
                      background: step.gradient,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 1,
                      boxShadow: `0 8px 24px ${alpha(
                        theme.palette.primary.main,
                        0.25
                      )}`,
                    }}
                  >
                    {step.icon}
                  </Box>

                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ fontSize: "1.1rem" }}
                  >
                    {step.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ lineHeight: 1.6 }}
                  >
                    {step.description}
                  </Typography>
                </Stack>

                {index < steps.length - 1 && (
                  <Box
                    sx={{
                      position: "absolute",
                      right: { xs: "50%", md: -24 },
                      top: { xs: "auto", md: "50%" },
                      bottom: { xs: -20, md: "auto" },
                      transform: {
                        xs: "translate(50%, 0)",
                        md: "translate(0, -50%)",
                      },
                      display: { xs: "flex", md: "none" },
                      color: "primary.main",
                      opacity: 0.5,
                      zIndex: 1,
                    }}
                  >
                    <ArrowForward sx={{ fontSize: 28 }} />
                  </Box>
                )}
              </Box>
            </motion.div>
          ))}
        </Box>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          viewport={{ once: true }}
        >
          <Box
            sx={{
              mt: 6,
              p: 3,
              borderRadius: 3,
              background: theme.palette.mode === "dark"
                ? alpha("#111827", 0.6)
                : alpha("#fff", 0.8),
              border: `1px solid ${alpha(
                theme.palette.mode === "dark" ? "#fff" : "#000",
                0.06
              )}`,
              textAlign: "center",
            }}
          >
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                background: theme.customGradients.primary,
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Create → Draft → Review → Publish
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, fontSize: "0.875rem" }}
            >
              Streamlined workflow designed for modern content teams
            </Typography>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}