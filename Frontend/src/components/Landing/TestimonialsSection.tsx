import {
  Box,
  Container,
  Grid,
  Typography,
  Avatar,
  Card,
  alpha,
  useTheme,
} from "@mui/material";
import { FormatQuote } from "@mui/icons-material";
import { motion } from "framer-motion";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Content Lead at TechFlow",
    quote:
      "CMS Platform transformed how our team publishes content. The visual editor alone saved us 10+ hours per week.",
    initials: "SC",
  },
  {
    name: "Marcus Rivera",
    role: "Founder, Digital Studio",
    quote:
      "The AI-powered RAG features help our readers find answers instantly. It's like having a smart assistant built into every post.",
    initials: "MR",
  },
  {
    name: "Emily Watson",
    role: "Editor-in-Chief, MediaHub",
    quote:
      "Admin moderation tools are excellent. Reports, audit logs, and role management give us full control over our platform.",
    initials: "EW",
  },
];

export default function TestimonialsSection() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: alpha(theme.palette.background.default, 0.5),
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Typography
            variant="overline"
            sx={{ color: "primary.main", letterSpacing: 2, fontWeight: 700 }}
          >
            Testimonials
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 800,
              mt: 1,
              letterSpacing: "-0.025em",
            }}
          >
            Loved by content teams
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mt: 1.5, maxWidth: 520, mx: "auto" }}
          >
            See why creators and teams choose CMS Platform for their publishing workflow.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {testimonials.map((item, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={item.name}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
              >
                <Card
                  sx={{
                    p: 3.5,
                    height: "100%",
                    borderRadius: 4,
                    transition: "all 0.25s ease",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: theme.customShadows.cardHover,
                    },
                  }}
                >
                  <FormatQuote
                    sx={{ fontSize: 32, color: "primary.main", opacity: 0.4, mb: 2 }}
                  />
                  <Typography
                    variant="body1"
                    sx={{ lineHeight: 1.75, mb: 3, fontStyle: "italic" }}
                  >
                    "{item.quote}"
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Avatar
                      sx={{
                        bgcolor: alpha(theme.palette.primary.main, 0.15),
                        color: "primary.main",
                        fontWeight: 700,
                      }}
                    >
                      {item.initials}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {item.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {item.role}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
