import { createTheme, alpha, type ThemeOptions } from "@mui/material/styles";
import { colors, gradients, shadows, transitions } from "./tokens";

declare module "@mui/material/styles" {
  interface Theme {
    customGradients: {
      primary: string;
      hero: string;
      card: string;
      accent: string;
      mesh: string;
    };
    customShadows: typeof shadows;
  }

  interface ThemeOptions {
    customGradients?: {
      primary?: string;
      hero?: string;
      card?: string;
      accent?: string;
      mesh?: string;
    };
    customShadows?: typeof shadows;
  }

  interface Palette {
    surface: {
      elevated: string;
      subtle: string;
    };
  }

  interface PaletteOptions {
    surface?: {
      elevated?: string;
      subtle?: string;
    };
  }
}

const sharedTypography = {
  fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica Neue", sans-serif',
  h1: { fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 },
  h2: { fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.15 },
  h3: { fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.2 },
  h4: { fontWeight: 700, letterSpacing: "-0.015em", lineHeight: 1.25 },
  h5: { fontWeight: 600, lineHeight: 1.35 },
  h6: { fontWeight: 600, lineHeight: 1.4 },
  subtitle1: { fontWeight: 600, letterSpacing: "-0.01em" },
  subtitle2: { fontWeight: 600, fontSize: "0.8125rem" },
  body1: { lineHeight: 1.65, fontSize: "0.9375rem" },
  body2: { lineHeight: 1.6, fontSize: "0.875rem" },
  caption: { lineHeight: 1.5, fontSize: "0.75rem" },
  overline: { letterSpacing: "0.1em", fontWeight: 600, fontSize: "0.6875rem" },
};

function buildComponentOverrides(mode: "light" | "dark") {
  const isDark = mode === "dark";
  const primary = isDark ? colors.dark.accent.teal : "#0D9488";
  const borderColor = isDark ? colors.dark.border.default : colors.light.border.default;
  const inputBg = isDark ? alpha(colors.dark.card.default, 0.5) : alpha(colors.light.bg.subtle, 0.7);
  const rowHover = isDark ? alpha("#2DD4BF", 0.05) : alpha("#0D9488", 0.04);
  const rowAlt = isDark ? alpha("#FFFFFF", 0.015) : alpha("#0D9488", 0.02);

  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: isDark
            ? "rgba(45,212,191,0.25) transparent"
            : "rgba(13,148,136,0.2) transparent",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: false },
      styleOverrides: {
        root: {
          textTransform: "none" as const,
          fontWeight: 600,
          borderRadius: "10px",
          padding: "8px 18px",
          fontSize: "0.875rem",
          transition: `all ${transitions.normal}`,
          "&:active": { transform: "scale(0.98)" },
        },
        contained: {
          background: gradients.primary,
          backgroundSize: "200% 200%",
          boxShadow: isDark ? shadows.glow : "0 2px 12px rgba(13,148,136,0.2)",
          "&:hover": {
            backgroundPosition: "100% 50%",
            boxShadow: isDark ? "0 4px 24px rgba(45,212,191,0.25)" : "0 4px 20px rgba(13,148,136,0.25)",
            transform: "translateY(-1px)",
          },
        },
        containedSecondary: {
          background: gradients.accent,
          "&:hover": { background: gradients.accent },
        },
        outlined: {
          borderColor: alpha(borderColor, 0.8),
          borderWidth: "1px",
          "&:hover": {
            borderColor: primary,
            borderWidth: "1px",
            backgroundColor: alpha(primary, 0.06),
          },
        },
        text: {
          "&:hover": { backgroundColor: alpha(primary, 0.08) },
        },
        sizeLarge: { padding: "12px 24px", fontSize: "0.9375rem", borderRadius: "12px" },
        sizeSmall: { padding: "5px 14px", fontSize: "0.8125rem", borderRadius: "8px" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: "10px",
          transition: `all ${transitions.normal}`,
          "&:hover": { backgroundColor: alpha(primary, 0.1) },
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined" as const },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: "12px",
            backgroundColor: inputBg,
            transition: `all ${transitions.normal}`,
            "& fieldset": { borderColor: alpha(borderColor, 0.6) },
            "&:hover fieldset": { borderColor: alpha(primary, 0.5) },
            "&.Mui-focused fieldset": { borderWidth: "1.5px", borderColor: primary },
            "&.Mui-focused": { boxShadow: `0 0 0 3px ${alpha(primary, 0.15)}` },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: "12px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          "&.Mui-focused": { color: primary },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { marginLeft: 4, fontSize: "0.75rem" },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${alpha(borderColor, isDark ? 0.5 : 0.8)}`,
          backgroundImage: "none",
          transition: `all ${transitions.normal}`,
          "&:hover": {
            borderColor: alpha(primary, 0.25),
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 12,
        },
        elevation1: { boxShadow: isDark ? shadows.sm : "0 1px 3px rgba(0,0,0,0.06)" },
        elevation2: { boxShadow: isDark ? shadows.md : "0 2px 8px rgba(0,0,0,0.08)" },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backdropFilter: "blur(12px)",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: "8px",
          fontWeight: 500,
          fontSize: "0.75rem",
          transition: `all ${transitions.fast}`,
        },
        filled: {
          backgroundColor: alpha(primary, isDark ? 0.15 : 0.1),
          color: isDark ? colors.dark.text.secondary : primary,
          "&:hover": { backgroundColor: alpha(primary, isDark ? 0.22 : 0.15) },
        },
        outlined: {
          borderColor: alpha(borderColor, 0.8),
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: { minHeight: 44 },
        indicator: {
          height: 3,
          borderRadius: "3px 3px 0 0",
          background: gradients.primary,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none" as const,
          fontWeight: 600,
          fontSize: "0.875rem",
          minHeight: 44,
          transition: `color ${transitions.normal}`,
          "&.Mui-selected": { color: primary },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: `1px solid ${alpha(borderColor, 0.5)}`,
          overflow: "hidden",
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-head": {
            fontWeight: 600,
            fontSize: "0.75rem",
            letterSpacing: "0.04em",
            textTransform: "uppercase" as const,
            backgroundColor: isDark ? colors.dark.card.elevated : colors.light.bg.subtle,
            borderBottom: `1px solid ${alpha(borderColor, 0.5)}`,
            position: "sticky" as const,
            top: 0,
            zIndex: 1,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: `background-color ${transitions.fast}`,
          "&:nth-of-type(even)": { backgroundColor: rowAlt },
          "&:hover": { backgroundColor: rowHover },
          "&:last-child td": { borderBottom: 0 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: alpha(borderColor, 0.4),
          padding: "14px 16px",
          fontSize: "0.875rem",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 20,
          border: `1px solid ${alpha(borderColor, 0.5)}`,
          backgroundImage: "none",
          boxShadow: isDark ? shadows.lg : "0 24px 48px rgba(0,0,0,0.12)",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: `1px solid ${alpha(borderColor, 0.5)}`,
          boxShadow: isDark ? shadows.lg : "0 8px 32px rgba(0,0,0,0.12)",
          marginTop: 4,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: "2px 6px",
          padding: "8px 12px",
          fontSize: "0.875rem",
          transition: `all ${transitions.fast}`,
          "&:hover": { backgroundColor: alpha(primary, 0.08) },
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: isDark ? alpha("#FFFFFF", 0.06) : alpha("#000000", 0.06),
        },
        wave: {
          "&::after": {
            background: `linear-gradient(90deg, transparent, ${alpha(isDark ? "#fff" : "#000", 0.04)}, transparent)`,
          },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          border: `1px solid ${alpha(borderColor, 0.5)}`,
          boxShadow: isDark ? shadows.lg : "0 8px 24px rgba(0,0,0,0.1)",
        },
        option: {
          borderRadius: 8,
          margin: "2px 6px",
          "&[aria-selected='true']": {
            backgroundColor: alpha(primary, 0.12),
          },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontSize: "0.875rem",
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: alpha(borderColor, 0.5) },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          "& .MuiSwitch-switchBase.Mui-checked": {
            color: primary,
            "& + .MuiSwitch-track": { backgroundColor: alpha(primary, 0.5) },
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: alpha(borderColor, 0.8),
          "&.Mui-checked": { color: primary },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: alpha(borderColor, 0.8),
          "&.Mui-checked": { color: primary },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: 8,
          fontSize: "0.75rem",
          fontWeight: 500,
          padding: "6px 12px",
          backgroundColor: isDark ? colors.dark.card.elevated : "#1E293B",
          border: `1px solid ${alpha(borderColor, 0.5)}`,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 12 },
        standardSuccess: {
          backgroundColor: alpha(colors.dark.accent.emerald, isDark ? 0.12 : 0.08),
          color: isDark ? colors.dark.accent.emerald : "#059669",
        },
        standardError: {
          backgroundColor: alpha(colors.dark.accent.rose, isDark ? 0.12 : 0.08),
          color: isDark ? colors.dark.accent.rose : "#E11D48",
        },
        standardWarning: {
          backgroundColor: alpha(colors.dark.accent.amber, isDark ? 0.12 : 0.08),
          color: isDark ? colors.dark.accent.amber : "#D97706",
        },
      },
    },
    MuiPagination: {
      styleOverrides: {
        root: {
          "& .MuiPaginationItem-root": {
            borderRadius: 10,
            fontWeight: 600,
            transition: `all ${transitions.fast}`,
          },
          "& .Mui-selected": {
            background: gradients.primary,
            color: "#fff",
            "&:hover": { background: gradients.primary },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, height: 6 },
        bar: { borderRadius: 4, background: gradients.primary },
      },
    },
  };
}

function createAppTheme(mode: "light" | "dark") {
  const isDark = mode === "dark";

  const palette = isDark
    ? {
        mode: "dark" as const,
        primary: {
          main: colors.dark.accent.teal,
          light: "#5EEAD4",
          dark: "#14B8A6",
          contrastText: "#0A0A0F",
        },
        secondary: {
          main: colors.dark.accent.violet,
          light: "#C4B5FD",
          dark: "#7C3AED",
        },
        background: {
          default: colors.dark.bg.default,
          paper: colors.dark.card.default,
        },
        surface: {
          elevated: colors.dark.bg.elevated,
          subtle: colors.dark.bg.subtle,
        },
        text: {
          primary: colors.dark.text.primary,
          secondary: colors.dark.text.secondary,
          disabled: colors.dark.text.muted,
        },
        divider: alpha(colors.dark.border.default, 0.5),
        success: { main: colors.dark.accent.emerald, light: "#34D399", dark: "#059669" },
        warning: { main: colors.dark.accent.amber, light: "#FBBF24", dark: "#D97706" },
        error: { main: colors.dark.accent.rose, light: "#FB7185", dark: "#E11D48" },
        info: { main: colors.dark.accent.cyan, light: "#22D3EE", dark: "#0891B2" },
      }
    : {
        mode: "light" as const,
        primary: {
          main: "#0D9488",
          light: "#14B8A6",
          dark: "#0F766E",
          contrastText: "#FFFFFF",
        },
        secondary: {
          main: "#7C3AED",
          light: "#A78BFA",
          dark: "#6D28D9",
        },
        background: {
          default: colors.light.bg.default,
          paper: colors.light.card.default,
        },
        surface: {
          elevated: colors.light.bg.elevated,
          subtle: colors.light.bg.subtle,
        },
        text: {
          primary: colors.light.text.primary,
          secondary: colors.light.text.secondary,
          disabled: colors.light.text.muted,
        },
        divider: alpha(colors.light.border.default, 0.8),
        success: { main: "#10B981", light: "#34D399", dark: "#059669" },
        warning: { main: "#F59E0B", light: "#FBBF24", dark: "#D97706" },
        error: { main: "#F43F5E", light: "#FB7185", dark: "#E11D48" },
        info: { main: "#06B6D4", light: "#22D3EE", dark: "#0891B2" },
      };

  const themeOptions: ThemeOptions = {
    palette,
    typography: sharedTypography,
    shape: { borderRadius: 12 },
    customGradients: {
      primary: gradients.primary,
      hero: isDark ? gradients.hero : gradients.heroLight,
      card: gradients.card,
      accent: gradients.accent,
      mesh: gradients.mesh,
    },
    customShadows: shadows,
    components: buildComponentOverrides(mode),
  };

  return createTheme(themeOptions);
}

export const lightTheme = createAppTheme("light");
export const darkTheme = createAppTheme("dark");
