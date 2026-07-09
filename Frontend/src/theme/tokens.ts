/** Premium design tokens — visual only */
export const colors = {
  dark: {
    bg: {
      default: "#0A0A0F",
      elevated: "#12121A",
      subtle: "#18181F",
    },
    card: {
      default: "#16161E",
      elevated: "#1C1C26",
    },
    border: {
      default: "#2A2A38",
      subtle: "rgba(42, 42, 56, 0.6)",
    },
    text: {
      primary: "#F4F4F5",
      secondary: "#A1A1AA",
      muted: "#71717A",
    },
    accent: {
      teal: "#2DD4BF",
      cyan: "#22D3EE",
      violet: "#A78BFA",
      blue: "#38BDF8",
      emerald: "#34D399",
      amber: "#FBBF24",
      rose: "#FB7185",
    },
  },
  light: {
    bg: {
      default: "#FAFAFA",
      elevated: "#FFFFFF",
      subtle: "#F4F4F5",
    },
    card: {
      default: "#FFFFFF",
      elevated: "#FAFAFA",
    },
    border: {
      default: "#E4E4E7",
      subtle: "rgba(228, 228, 231, 0.9)",
    },
    text: {
      primary: "#18181B",
      secondary: "#52525B",
      muted: "#A1A1AA",
    },
  },
} as const;

export const shadows = {
  sm: "0 1px 2px rgba(0, 0, 0, 0.2)",
  md: "0 4px 16px rgba(0, 0, 0, 0.12)",
  lg: "0 12px 40px rgba(0, 0, 0, 0.18)",
  glow: "0 0 32px rgba(45, 212, 191, 0.12)",
  cardHover: "0 12px 40px rgba(0, 0, 0, 0.22)",
} as const;

export const transitions = {
  fast: "150ms cubic-bezier(0.4, 0, 0.2, 1)",
  normal: "250ms cubic-bezier(0.4, 0, 0.2, 1)",
  slow: "400ms cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

export const gradients = {
  primary: "linear-gradient(135deg, #2DD4BF 0%, #22D3EE 50%, #A78BFA 100%)",
  primarySubtle: "linear-gradient(135deg, rgba(45,212,191,0.12) 0%, rgba(167,139,250,0.08) 100%)",
  hero: "linear-gradient(160deg, #0A0A0F 0%, #12121A 45%, #0F172A 100%)",
  heroLight: "linear-gradient(160deg, #FAFAFA 0%, #F0FDFA 40%, #F5F3FF 100%)",
  card: "linear-gradient(135deg, rgba(45,212,191,0.06) 0%, rgba(167,139,250,0.04) 100%)",
  accent: "linear-gradient(135deg, #34D399 0%, #2DD4BF 100%)",
  mesh:
    "radial-gradient(ellipse at 15% 40%, rgba(45,212,191,0.14) 0%, transparent 55%), radial-gradient(ellipse at 85% 15%, rgba(167,139,250,0.1) 0%, transparent 50%), radial-gradient(ellipse at 70% 85%, rgba(34,211,238,0.08) 0%, transparent 45%)",
} as const;
