import {
  Box,
  Container,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme,
  alpha,
} from "@mui/material";
import { ExpandMore, Help } from "@mui/icons-material";

const faqs = [
  {
    q: "What is CMS Platform?",
    a: "CMS Platform is a full-stack content management system with a visual drag-and-drop editor, media library, AI-powered summarization, real-time notifications, and admin moderation tools.",
  },
  {
    q: "Do I need coding skills to create content?",
    a: "No. Use our visual builder to compose posts with sections, columns, text blocks, images, and videos — no HTML required.",
  },
  {
    q: "Is there a free plan?",
    a: "Yes. You can sign up for free and start creating drafts immediately. Publish and collaborate features are included for authors.",
  },
  {
    q: "How does AI RAG work?",
    a: "Our RAG pipeline indexes published content so readers can ask questions and get semantic answers powered by your posts.",
  },
  {
    q: "Can admins moderate content?",
    a: "Absolutely. Admins can review reports, manage users, view audit logs, soft-delete or restore posts, and manage templates and categories.",
  },
];

export default function FAQSection() {
  const theme = useTheme();

  return (
    <Box
      id="faq"
      sx={{
        py: { xs: 8, md: 12 },
        background: theme.customGradients.card,
      }}
    >
      <Container maxWidth="md">
        <Box sx={{ textAlign: "center", mb: 5 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.75,
              borderRadius: 100,
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              mb: 2,
            }}
          >
            <Help sx={{ fontSize: 18, color: "primary.main" }} />
            <Typography variant="caption" fontWeight={700} color="primary.main">
              FAQ
            </Typography>
          </Box>
          <Typography variant="h3" fontWeight={800} letterSpacing="-0.025em">
            Frequently asked questions
          </Typography>
        </Box>

        {faqs.map((faq, i) => (
          <Accordion
            key={faq.q}
            defaultExpanded={i === 0}
            sx={{
              mb: 1.5,
              borderRadius: "12px !important",
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              "&:before": { display: "none" },
              overflow: "hidden",
            }}
          >
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography fontWeight={600}>{faq.q}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.75 }}>
                {faq.a}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Container>
    </Box>
  );
}
