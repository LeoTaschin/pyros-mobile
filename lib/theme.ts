/**
 * Design tokens — alinhados com pyros-web/app/globals.css
 */

export const dark = {
  bgBase:     "#020617",
  bgSurface:  "#1E1E1E",
  bgElevated: "#222121",
  border:     "rgba(255,255,255,0.08)",

  textPrimary:   "#F8FAFC",
  textSecondary: "#94A3B8",
  textMuted:     "#64748B",

  pyrosRed: "#EF4444",
  critical: "#DC2626",
  thermal:  "#F59E0B",
  warning:  "#FACC15",
  success:  "#22C55E",
  info:     "#38BDF8",

  nivel: {
    CRITICO:     { bg: "#DC2626", bgMuted: "rgba(220,38,38,0.15)",  text: "#FCA5A5" },
    ALERTA:      { bg: "#F59E0B", bgMuted: "rgba(245,158,11,0.15)", text: "#FDE68A" },
    MONITORANDO: { bg: "#FACC15", bgMuted: "rgba(250,204,21,0.15)", text: "#FEF08A" },
    SEGURO:      { bg: "#22C55E", bgMuted: "rgba(34,197,94,0.15)",  text: "#86EFAC" },
  },
} as const;

export const light = {
  bgBase:     "#F1F5F9",
  bgSurface:  "#FFFFFF",
  bgElevated: "#FDFDFD",
  border:     "rgba(0,0,0,0.08)",

  textPrimary:   "#0F172A",
  textSecondary: "#475569",
  textMuted:     "#94A3B8",

  pyrosRed: "#EF4444",
  critical: "#DC2626",
  thermal:  "#F59E0B",
  warning:  "#FACC15",
  success:  "#22C55E",
  info:     "#38BDF8",

  nivel: {
    CRITICO:     { bg: "#DC2626", bgMuted: "rgba(220,38,38,0.10)",  text: "#DC2626" },
    ALERTA:      { bg: "#F59E0B", bgMuted: "rgba(245,158,11,0.10)", text: "#B45309" },
    MONITORANDO: { bg: "#CA8A04", bgMuted: "rgba(202,138,4,0.10)",  text: "#854D0E" },
    SEGURO:      { bg: "#16A34A", bgMuted: "rgba(22,163,74,0.10)",  text: "#15803D" },
  },
} as const;

export type Theme = typeof dark;

// fallback export para quem ainda importa { colors }
export const colors = dark;
