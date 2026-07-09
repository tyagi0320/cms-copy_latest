import {
  AppBar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  RocketLaunch,
} from "@mui/icons-material";

import Logo from "../../components/ui/Logo";
import ThemeToggle from "../../theme/ThemeToggle";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "FAQ", href: "#faq" },
];

export default function LandingNavbar() {
  const navigate = useNavigate();
  const theme = useTheme();

  const handleScroll = (href: string) => {
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      color="transparent"
      sx={{
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        background: theme.palette.mode === "dark"
          ? alpha("#111827", 0.8)
          : alpha("#ffffff", 0.85),
        borderBottom: `1px solid ${alpha(
          theme.palette.mode === "dark" ? "#fff" : "#000",
          0.08
        )}`,
        transition: "all 0.3s ease",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ py: 1.5 }}>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Logo size={36} />
            </Box>
          </motion.div>

          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              gap: 1,
              ml: 4,
            }}
          >
            {navLinks.map((link, i) => (
              <motion.div
                key={link.label}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
              >
                <Button
                  onClick={() => handleScroll(link.href)}
                  sx={{
                    px: 2,
                    py: 1,
                    color: "text.secondary",
                    fontWeight: 500,
                    fontSize: "0.9rem",
                    textTransform: "none",
                    borderRadius: 2,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      background: alpha("#2563eb", 0.08),
                      color: "primary.main",
                      transform: "translateY(-1px)",
                    },
                  }}
                >
                  {link.label}
                </Button>
              </motion.div>
            ))}
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <ThemeToggle />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Button
                onClick={() => navigate("/auth/login")}
                sx={{
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  textTransform: "none",
                  color: "text.primary",
                  "&:hover": {
                    background: alpha("#2563eb", 0.08),
                  },
                }}
              >
                Sign In
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                variant="contained"
                onClick={() => navigate("/auth/register")}
                endIcon={<RocketLaunch />}
                sx={{
                  px: 3,
                  py: 1,
                  fontWeight: 700,
                  textTransform: "none",
                  background: theme.customGradients.primary,
                  backgroundSize: "200% 200%",
                  boxShadow: `0 4px 12px ${alpha("#2563eb", 0.25)}`,
                  "&:hover": {
                    boxShadow: `0 6px 20px ${alpha("#2563eb", 0.35)}`,
                    transform: "translateY(-2px)",
                  },
                }}
              >
                Get Started
              </Button>
            </motion.div>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}