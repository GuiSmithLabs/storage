"use client";

import { createTheme } from "@mui/material/styles";

// Visual "Sidebar clássica" (dark), escolhido entre as opções de design
const colors = {
  background: "#0d1117",
  surface: "#151b23",
  surfaceHover: "#1f2733",
  border: "#262f3b",
  text: "#e6edf3",
  textMuted: "#9aa7b6",
  primary: "#4c8dff",
  onPrimary: "#08101c",
  success: "#3fb980",
};

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "dark",
    primary: { main: colors.primary, contrastText: colors.onPrimary },
    success: { main: colors.success },
    background: { default: colors.background, paper: colors.surface },
    text: { primary: colors.text, secondary: colors.textMuted },
    divider: colors.border,
    action: { hover: colors.surfaceHover, selected: colors.surfaceHover },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-inter), system-ui, sans-serif",
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: { styleOverrides: { root: { minHeight: 44, borderRadius: 8 } } },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundColor: colors.surface, borderRight: `1px solid ${colors.border}` },
      },
    },
  },
});
