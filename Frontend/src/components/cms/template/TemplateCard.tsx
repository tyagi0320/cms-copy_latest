import {
  Card,
  CardContent,
  Chip,
  Box,
  Typography,
  Button,
  alpha,
} from "@mui/material";
import {
  Style,
  ViewColumn,
  Dashboard,
  CheckCircle,
} from "@mui/icons-material";
import type { Template } from "../../../types/cms.types";

interface Props {
  template: Template;
  onSelect: (template: Template) => void;
  onClose: () => void;
}

export default function TemplateCard({ template, onSelect }: Props) {
  const limits = template.schema?.limits ?? {
    max_sections: 0,
    max_columns_per_section: 0,
    max_blocks_per_column: 0,
  };

  const allowedBlocks = template.schema?.allowed_blocks ?? [];

  return (
    <Card
      sx={{
        borderRadius: 2,
        border: "1px solid",
        borderColor: "divider",
        height: "100%",
        transition: "border-color 0.15s ease",
        bgcolor: "background.paper",
        "&:hover": {
          borderColor: alpha("#2563eb", 0.3),
        },
      }}
    >
      <CardContent sx={{ p: 2, display: "flex", flexDirection: "column", height: "100%" }}>
        <Box
          sx={{
            p: 1,
            borderRadius: 1.5,
            bgcolor: alpha("#2563eb", 0.08),
            color: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            alignSelf: "flex-start",
            mb: 1.5,
          }}
        >
          <Style sx={{ fontSize: 22 }} />
        </Box>

        <Typography variant="h6" sx={{ fontWeight: 600, mb: 1.5, fontSize: "1.05rem" }}>
          {template.name}
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 2 }}>
          {[
            { icon: Dashboard, label: "Sections", value: limits.max_sections },
            { icon: ViewColumn, label: "Columns", value: limits.max_columns_per_section },
            { icon: Style, label: "Blocks", value: limits.max_blocks_per_column },
          ].map(({ icon: Icon, label, value }) => (
            <Box key={label} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Icon sx={{ fontSize: 16, color: "text.secondary" }} />
              <Typography variant="body2" color="text.secondary">
                {label}: <strong>{value}</strong>
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 2, mt: "auto" }}>
          {allowedBlocks.map((block) => (
            <Chip
              key={block}
              label={block}
              size="small"
              sx={{ height: 20, fontSize: "0.7rem", fontWeight: 500 }}
            />
          ))}
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="small"
          startIcon={<CheckCircle sx={{ fontSize: 16 }} />}
          onClick={() => onSelect(template)}
        >
          Use Template
        </Button>
      </CardContent>
    </Card>
  );
}