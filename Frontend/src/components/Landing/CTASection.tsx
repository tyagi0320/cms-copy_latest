import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { RocketLaunch, Star } from "@mui/icons-material";

export default function CTASection() {
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Container maxWidth="lg">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <Box
            sx={{
              position: "relative",
              background: theme.customGradients.primary,
              borderRadius: 6,
              p: { xs: 4, md: 6 },
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: `radial-gradient(circle at 20% 50%, ${alpha("#fff", 0.15)} 0%, transparent 50%),
                             radial-gradient(circle at 80% 80%, ${alpha("#fff", 0.1)} 0%, transparent 40%)`,
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: -20,
                right: -20,
                opacity: 0.1,
              }}
            >
              <Star sx={{ fontSize: 200, color: "#fff" }} />
            </Box>

            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Stack
                spacing={4}
                sx={{
                  alignItems: "center",
                }}
              >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                viewport={{ once: true }}
              >
                <Box
                  sx={{
                    width: 72,
                    height: 72,
                    borderRadius: 3,
                    background: alpha("#fff", 0.2),
                    backdropFilter: "blur(10px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mb: 2,
                  }}
                >
                  <RocketLaunch sx={{ fontSize: 40, color: "#fff" }} />
                </Box>
              </motion.div>

              <Typography
                sx={{
                  color: "#fff",
                  fontSize: { xs: "2rem", md: "2.5rem" },
                  fontWeight: 800,
                  letterSpacing: "-0.02em",
                  textAlign: "center",
                  lineHeight: 1.2,
                }}
              >
                Ready to Build Amazing Content?
              </Typography>

              <Typography
                sx={{
                  color: alpha("#fff", 0.9),
                  maxWidth: 500,
                  textAlign: "center",
                  fontWeight: 400,
                  lineHeight: 1.7,
                  fontSize: "1.25rem",
                }}
              >
                Join thousands of content creators who trust our platform to power
                their digital experiences.
              </Typography>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  size="large"
                  variant="contained"
                  onClick={() => navigate("/auth/register")}
                  sx={{
                    px: 5,
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: 700,
                    background: "#fff",
                    color: theme.palette.primary.dark,
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
                    "&:hover": {
                      background: "#fff",
                      transform: "translateY(-2px)",
                      boxShadow: "0 12px 32px rgba(0, 0, 0, 0.3)",
                    },
                  }}
                >
                  Get Started Now
                </Button>
              </motion.div>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  gap: 2,
                  alignItems: "center",
                  marginTop: 2,
                }}
              >
                <Typography
                  sx={{
                    color: alpha("#fff", 0.8),
                    fontSize: "0.875rem",
                  }}
                >
                  Free forever • No credit card required
                </Typography>
              </Box>
            </Stack>
            </Box>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}