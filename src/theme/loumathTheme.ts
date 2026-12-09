import type { ThemeDefinition } from "vuetify";

export const LOUMATH_THEME_NAME = "loumath";

export const loumathTheme: ThemeDefinition = {
  dark: false,
  colors: {
    background: "#f6f1ff",
    surface: "#ffffff",
    "surface-variant": "#ece4ff",
    "on-surface-variant": "#2a1a5e",
    primary: "#7c3aed",
    "on-primary": "#ffffff",
    secondary: "#d946ef",
    "on-secondary": "#ffffff",
    info: "#3b82f6",
    "on-info": "#ffffff",
    success: "#2e8b6a",
    "on-success": "#ffffff",
    warning: "#f5b800",
    "on-warning": "#2a1a5e",
    error: "#c2410c",
    "on-error": "#ffffff",
    ink: "#2a1a5e",
    "ink-soft": "#5b4b8a",
    nombres: "#ff5fa2",
    lettres: "#3b82f6",
    mots: "#8b5cf6",
    anglais: "#d946ef",
    crown: "#f5b800",
    "crown-soft": "#fff4cc",
    "crown-ink": "#7a5200",
  },
  // Vuetify defaults (0.04 hover, 0.12 focus) are too faint for children: the hover must be seen at once.
  variables: {
    "hover-opacity": 0.22,
    "focus-opacity": 0.3,
    "pressed-opacity": 0.35,
  },
};
