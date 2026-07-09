import {
  Box,
  Container,
  Grid,
  Typography,
  Divider,
  useTheme,
  alpha,
  Link,
} from "@mui/material";

import { motion } from "framer-motion";
import { Dashboard, GitHub, Twitter, LinkedIn, Mail } from "@mui/icons-material";

const footerLinks = {
  Product: ["Features", "Pricing", "Integrations", "Changelog"],
  Resources: ["Documentation", "API Reference", "Blog", "Community"],
  Company: ["About", "Careers", "Contact", "Partners"],
  Legal: ["Privacy Policy", "Terms of Service", "Cookie Policy"],
};

const socialLinks = [
  { icon: <GitHub />, label: "GitHub", href: "#" },
  { icon: <Twitter />, label: "Twitter", href: "#" },
  { icon: <LinkedIn />, label: "LinkedIn", href: "#" },
  { icon: <Mail />, label: "Email", href: "#" },
];

export default function Footer() {
  const theme = useTheme();

  return (
    <Box
      component="footer"
      sx={{
        pt: { xs: 8, md: 12 },
        pb: 4,
        background: theme.palette.mode === "dark"
          ? `linear-gradient(180deg, ${alpha("#111827", 0)} 0%, ${alpha("#111827", 0.8)} 100%)`
          : `linear-gradient(180deg, ${alpha("#fafbfc", 0)} 0%, ${alpha("#eef2ff", 0.3)} 100%)`,
        borderTop: `1px solid ${alpha(theme.palette.mode === "dark" ? "#fff" : "#000", 0.06)}`,
      }}
    >
      <Container maxWidth="xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      background: theme.customGradients.primary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.3)}`,
                    }}
                  >
                    <Dashboard sx={{ color: "#fff", fontSize: 24 }} />
                  </Box>
                  <Typography
                    sx={(t) => ({
                      fontWeight: 800,
                      fontSize: "1.25rem",
                      background: theme.customGradients.primary,
                      backgroundClip: "text",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      letterSpacing: "-0.02em",
                    })}
                  >
                    CMS Platform
                  </Typography>
                </Box>

                <Typography
                  sx={(t) => ({
                    color: t.palette.text.secondary,
                    maxWidth: 300,
                    lineHeight: 1.7,
                    fontSize: "0.875rem",
                  })}
                >
                  Empowering content creators with intuitive tools for building
                  remarkable digital experiences.
                </Typography>

                <Box sx={{ mt: 2, display: "flex", flexDirection: "row", gap: 1 }}>
                  {socialLinks.map((social) => (
                    <Box
                      key={social.label}
                      component="a"
                      href={social.href}
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "text.secondary",
                        transition: "all 0.2s ease",
                        background: alpha("#2563eb", 0.05),
                        "&:hover": {
                          background: theme.customGradients.primary,
                          color: "#fff",
                          transform: "translateY(-2px)",
                          boxShadow: `0 6px 16px ${alpha("#2563eb", 0.3)}`,
                        },
                      }}
                    >
                      {social.icon}
                    </Box>
                  ))}
                </Box>
              </Box>
            </Grid>

            {Object.entries(footerLinks).map(([category, links]) => (
              <Grid key={category} size={{ xs: 6, md: 2 }}>
                <Typography
                  sx={{
                    mb: 2,
                    textTransform: "uppercase",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    letterSpacing: 1,
                    color: "text.primary",
                  }}
                >
                  {category}
                </Typography>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  {links.map((link) => (
                    <Link
                      key={link}
                      href="#"
                      underline="none"
                      sx={{
                        color: "text.secondary",
                        fontSize: "0.875rem",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          color: "primary.main",
                          transform: "translateX(4px)",
                        },
                      }}
                    >
                      {link}
                    </Link>
                  ))}
                </Box>
              </Grid>
            ))}
          </Grid>
        </motion.div>

        <Divider sx={{ my: 4, opacity: 0.1 }} />

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          viewport={{ once: true }}
        >
          <Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, alignItems: "center", justifyContent: "space-between", gap: 2 }}>
            <Typography
              sx={(t) => ({
                color: t.palette.text.secondary,
                fontSize: "0.875rem",
              })}
            >
              © 2026 CMS Platform. All rights reserved.
            </Typography>

            <Box sx={{ display: "flex", flexDirection: "row", gap: 3 }}>
              <Link
                href="#"
                underline="none"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  transition: "color 0.2s ease",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                Privacy
              </Link>
              <Link
                href="#"
                underline="none"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  transition: "color 0.2s ease",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                Terms
              </Link>
              <Link
                href="#"
                underline="none"
                sx={{
                  color: "text.secondary",
                  fontSize: "0.875rem",
                  transition: "color 0.2s ease",
                  "&:hover": {
                    color: "primary.main",
                  },
                }}
              >
                Cookies
              </Link>
            </Box>
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}