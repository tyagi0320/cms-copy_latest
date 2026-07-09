import {
  Box,
  Button,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  alpha,
} from "@mui/material";
import { Check, Star } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const plans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    description: "Perfect for individual creators getting started",
    features: [
      "Visual post builder",
      "Up to 10 drafts",
      "Media library (100MB)",
      "Community feed access",
      "Email support",
    ],
    highlighted: false,
    cta: "Get Started",
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    description: "For growing teams that need more power",
    features: [
      "Everything in Starter",
      "Unlimited drafts & posts",
      "AI RAG summarization",
      "Real-time notifications",
      "Priority support",
      "Custom categories & tags",
    ],
    highlighted: true,
    cta: "Start Free Trial",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For organizations with advanced needs",
    features: [
      "Everything in Pro",
      "Admin moderation suite",
      "Audit logs & reports",
      "Role-based access control",
      "Dedicated support",
      "Custom integrations",
    ],
    highlighted: false,
    cta: "Contact Sales",
  },
];

export default function PricingSection() {
  const theme = useTheme();
  const navigate = useNavigate();

  return (
    <Box id="pricing" sx={{ py: { xs: 8, md: 12 } }}>
      <Container maxWidth="lg">
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Typography
            variant="overline"
            sx={{ color: "primary.main", letterSpacing: 2, fontWeight: 700 }}
          >
            Pricing
          </Typography>
          <Typography
            variant="h3"
            sx={{ fontWeight: 800, mt: 1, letterSpacing: "-0.025em" }}
          >
            Simple, transparent pricing
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1.5 }}>
            Start free. Upgrade when you're ready to scale.
          </Typography>
        </Box>

        <Grid container spacing={3} alignItems="stretch">
          {plans.map((plan, index) => (
            <Grid size={{ xs: 12, md: 4 }} key={plan.name}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                style={{ height: "100%" }}
              >
                <Card
                  sx={{
                    height: "100%",
                    borderRadius: 4,
                    position: "relative",
                    border: plan.highlighted
                      ? `2px solid ${theme.palette.primary.main}`
                      : undefined,
                    boxShadow: plan.highlighted
                      ? `0 8px 32px ${alpha(theme.palette.primary.main, 0.2)}`
                      : undefined,
                    transform: plan.highlighted ? "scale(1.02)" : undefined,
                  }}
                >
                  {plan.highlighted && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 16,
                        right: 16,
                        display: "flex",
                        alignItems: "center",
                        gap: 0.5,
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 100,
                        bgcolor: alpha(theme.palette.primary.main, 0.15),
                        color: "primary.main",
                      }}
                    >
                      <Star sx={{ fontSize: 14 }} />
                      <Typography variant="caption" fontWeight={700}>
                        Popular
                      </Typography>
                    </Box>
                  )}
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="h6" fontWeight={700} gutterBottom>
                      {plan.name}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5, mb: 1 }}>
                      <Typography variant="h3" fontWeight={800}>
                        {plan.price}
                      </Typography>
                      {plan.period && (
                        <Typography variant="body2" color="text.secondary">
                          {plan.period}
                        </Typography>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                      {plan.description}
                    </Typography>

                    <List dense disablePadding sx={{ mb: 3 }}>
                      {plan.features.map((feature) => (
                        <ListItem key={feature} disableGutters sx={{ py: 0.5 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            <Check sx={{ fontSize: 18, color: "success.main" }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={feature}
                            primaryTypographyProps={{ variant: "body2" }}
                          />
                        </ListItem>
                      ))}
                    </List>

                    <Button
                      fullWidth
                      variant={plan.highlighted ? "contained" : "outlined"}
                      size="large"
                      onClick={() => navigate("/auth/register")}
                    >
                      {plan.cta}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}
