import { IconButton, Tooltip, alpha, useTheme } from "@mui/material";
import { DarkMode, LightMode } from "@mui/icons-material";
import { useThemeMode } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { darkMode, toggleTheme } = useThemeMode();
  const theme = useTheme();

  return (
    <Tooltip title={darkMode ? "Light mode" : "Dark mode"} arrow>
      <IconButton
        onClick={toggleTheme}
        size="small"
        aria-label="Toggle theme"
        sx={{
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          bgcolor: alpha(theme.palette.background.paper, 0.6),
          transition: "all 0.25s ease",
          "&:hover": {
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            borderColor: alpha(theme.palette.primary.main, 0.3),
          },
        }}
      >
        {darkMode ? (
          <LightMode sx={{ fontSize: 18 }} />
        ) : (
          <DarkMode sx={{ fontSize: 18 }} />
        )}
      </IconButton>
    </Tooltip>
  );
}
