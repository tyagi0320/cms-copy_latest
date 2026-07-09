import { Box, Typography, type SxProps, type Theme } from "@mui/material";

interface LogoProps {
  size?: number;
  showText?: boolean;
  sx?: SxProps<Theme>;
}

export default function Logo({ size = 32, showText = true, sx }: LogoProps) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        ...sx,
      }}
    >
      <Box
        component="svg"
        viewBox="0 0 32 32"
        sx={{
          width: size,
          height: size,
          flexShrink: 0,
        }}
      >
        <defs>
          <linearGradient id="cms-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#cms-logo-grad)" />
        <path
          d="M8 10h16v2.5H8V10zm0 5.5h12v2.5H8v-2.5zm0 5.5h8v2.5H8V21z"
          fill="#fff"
          opacity="0.95"
        />
        <circle cx="24" cy="21" r="3" fill="#fff" opacity="0.85" />
      </Box>
      {showText && (
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            letterSpacing: "-0.02em",
            fontSize: size > 28 ? "1.125rem" : "0.9375rem",
            background: (theme) => theme.customGradients.primary,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          CMS Platform
        </Typography>
      )}
    </Box>
  );
}
