import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Skeleton,
  alpha,
  IconButton,
} from "@mui/material";
import {
  Close,
  Style,
} from "@mui/icons-material";
import { useEffect, useState } from "react";
import TemplateCard from "./TemplateCard";
import { cmsService } from "../../../services/cmsService";
import type { Template } from "../../../types/cms.types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (template: Template) => void;
}

export default function TemplateSelectionDialog({ open, onSelect, onClose }: Props) {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await cmsService.getTemplates();
        setTemplates(data);
      } finally {
        setLoading(false);
      }
    };
    if (open) {
      void load();
    }
  }, [open]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth sx={{ "& .MuiDialog-paper": { borderRadius: 2 } }}>
      <DialogTitle sx={{ m: 0, p: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              p: 0.75,
              borderRadius: 1.5,
              bgcolor: alpha("#2563eb", 0.08),
              color: "primary.main",
              display: "flex",
            }}
          >
            <Style sx={{ fontSize: 20 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Choose Template
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: "text.secondary",
            "&:hover": { bgcolor: alpha("#0f172a", 0.04) },
          }}
        >
          <Close sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2.5 }}>
        {loading ? (
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 1.5 }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} variant="rounded" height={280} sx={{ borderRadius: 2 }} />
            ))}
          </Box>
        ) : (
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gap: 1.5 }}>
            {templates.map((template) => (
              <TemplateCard key={template.id} template={template} onSelect={onSelect} onClose={onClose} />
            ))}
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}