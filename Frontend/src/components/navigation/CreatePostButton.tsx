import { Button, alpha, useTheme } from "@mui/material";
import { Add, EditNote } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";

interface Props {
  compact?: boolean;
}

export default function CreatePostButton({ compact }: Props) {
  const theme = useTheme();
  const navigate = useNavigate();

  return (
    <Button
      size="small"
      variant="contained"
      startIcon={compact ? undefined : <Add sx={{ fontSize: 18 }} />}
      onClick={() => navigate("/app/workspace")}
      sx={{
        textTransform: "none",
        fontWeight: 600,
        fontSize: "0.8125rem",
        borderRadius: 2,
        px: compact ? 1.25 : 2,
        minWidth: compact ? 36 : undefined,
        boxShadow: "none",
        background: theme.customGradients.primary,
        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        "&:hover": {
          boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.35)}`,
          transform: "translateY(-1px)",
        },
        ...(compact && {
          "& .MuiButton-startIcon": { margin: 0 },
        }),
      }}
    >
      {compact ? <EditNote sx={{ fontSize: 18 }} /> : "Workspace"}
    </Button>
  );
}
