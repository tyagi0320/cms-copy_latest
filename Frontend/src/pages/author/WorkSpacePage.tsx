import {
  Box,
  Typography,
  Button,
  alpha,
  useTheme,
  Card,
  CardContent,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Add, Article, Drafts, ArrowForward } from "@mui/icons-material";
import TemplateSelectionDialog from "../../components/cms/template/TemplateSelectionDialog";
import type { Template } from "../../types/cms.types";
import PageHeader from "../../components/ui/PageHeader";
import PageIntro from "../../components/ui/PageIntro";

export default function WorkspacePage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [openTemplateDialog, setOpenTemplateDialog] = useState(false);

  const handleTemplateSelect = (template: Template) => {
    sessionStorage.setItem("selectedTemplate", JSON.stringify(template));
    setOpenTemplateDialog(false);
    navigate("/app/workspace/editor");
  };

  const quickLinks = [
    {
      label: "My Content",
      desc: "Browse everything you've published and track performance.",
      path: "/app/my-content",
      icon: Article,
    },
    {
      label: "My Drafts",
      desc: "Pick up where you left off with saved drafts.",
      path: "/app/drafts",
      icon: Drafts,
    },
  ];

  return (
    <Box>
      <TemplateSelectionDialog
        open={openTemplateDialog}
        onClose={() => setOpenTemplateDialog(false)}
        onSelect={handleTemplateSelect}
      />

      <PageHeader
        title="Workspace"
        subtitle="Your creative home base"
        action={
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenTemplateDialog(true)}>
            New Post
          </Button>
        }
      />

      <PageIntro icon={<Add sx={{ fontSize: 20 }} />}>
        Choose a layout template first — each template defines how many sections, columns,
        and block types your post can contain. You can always save your draft and return later.
      </PageIntro>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 2.5,
        }}
      >
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.path}
              onClick={() => navigate(item.path)}
              sx={{
                cursor: "pointer",
                borderRadius: 3,
                transition: "all 0.25s ease",
                "&:hover": {
                  transform: "translateY(-3px)",
                  boxShadow: theme.customShadows.cardHover,
                  borderColor: alpha(theme.palette.primary.main, 0.3),
                },
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Box
                  sx={{
                    p: 1.25,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: "primary.main",
                    display: "inline-flex",
                    mb: 2,
                  }}
                >
                  <Icon sx={{ fontSize: 22 }} />
                </Box>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 0.75 }}>
                  {item.label}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65, mb: 2 }}>
                  {item.desc}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "primary.main" }}>
                  <Typography variant="caption" fontWeight={600}>
                    Open
                  </Typography>
                  <ArrowForward sx={{ fontSize: 14 }} />
                </Box>
              </CardContent>
            </Card>
          );
        })}
      </Box>
    </Box>
  );
}
