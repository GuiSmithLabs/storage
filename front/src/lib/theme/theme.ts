"use client";

import { createTheme } from "@mui/material/styles";

// Visual "Sidebar clássica" (dark), escolhido entre as opções de design
const colors = {
  background: "#0a100e",
  surface: "#121b18",
  surfaceHover: "#1f2d27",
  border: "#1f2d27",
  text: "#e4f2ec",
  textMuted: "#93aca1",
  primary: "#2fce8f",
  onPrimary: "#04160e",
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
