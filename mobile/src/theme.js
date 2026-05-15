// Design tokens for the dark theme
// Warm amber/gold primary on rich dark backgrounds

export const COLORS = {
  primary: "#E8A838",
  primaryDark: "#C48820",
  primaryLight: "#F5C96A",
  primaryGlow: "rgba(232, 168, 56, 0.15)",

  bg: "#0D0D0F",
  bgCard: "#1A1A1F",
  bgCardHover: "#222228",
  bgElevated: "#252530",
  bgOverlay: "rgba(0, 0, 0, 0.7)",

  surface: "#1E1E24",
  surfaceLight: "#2A2A32",

  textPrimary: "#F5F5F7",
  textSecondary: "#A0A0B0",
  textMuted: "#6B6B7B",
  textAccent: "#E8A838",

  success: "#34C759",
  error: "#FF3B30",
  warning: "#FF9500",
  info: "#5AC8FA",

  chatUser: "#2C2C3A",
  chatBot: "#1A1A1F",
  chatBotBorder: "rgba(232, 168, 56, 0.2)",

  border: "rgba(255, 255, 255, 0.08)",
  borderLight: "rgba(255, 255, 255, 0.04)",
};

export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32,
};

export const FONT_SIZES = {
  xs: 11, sm: 13, md: 15, lg: 17, xl: 20, xxl: 24, xxxl: 32, title: 28, hero: 36,
};

export const BORDER_RADIUS = {
  sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, pill: 50,
};

export const SHADOWS = {
  small: {
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15, shadowRadius: 4, elevation: 3,
  },
  medium: {
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 5,
  },
  glow: {
    shadowColor: "#E8A838", shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
};
