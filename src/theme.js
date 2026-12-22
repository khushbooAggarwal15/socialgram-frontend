const FONT_FAMILY = [
  "-apple-system",
  "BlinkMacSystemFont",
  '"Segoe UI"',
  "Roboto",
  "Helvetica",
  "Arial",
  "sans-serif",
].join(",");

export const LOGO_FONT = '"Grand Hotel", cursive';
export const LIKE_COLOR = "#FF3040";
export const ERROR_COLOR = "#ED4956";
export const STORY_RING =
  "linear-gradient(45deg, #FEC053, #F2703F 35%, #E0338B 70%, #A033C8)";

const palettes = {
  light: {
    primary: { main: "#0095F6", dark: "#1877F2", contrastText: "#FFFFFF" },
    background: { default: "#FFFFFF", paper: "#FFFFFF" },
    text: { primary: "#0F1419", secondary: "#6B6B6B" },
    divider: "#DBDBDB",
    field: "#FAFAFA",
  },
  dark: {
    primary: { main: "#0095F6", dark: "#1877F2", contrastText: "#FFFFFF" },
    background: { default: "#000000", paper: "#121212" },
    text: { primary: "#F5F5F5", secondary: "#A8A8A8" },
    divider: "#262626",
    field: "#1C1C1C",
  },
};

export const themeSettings = (mode) => ({
  palette: { mode, error: { main: ERROR_COLOR }, ...palettes[mode] },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: FONT_FAMILY,
    fontSize: 14,
    body1: { fontSize: 14, lineHeight: 1.4 },
    body2: { fontSize: 12, lineHeight: 1.4 },
    button: { fontWeight: 600, textTransform: "none" },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 20 } } },
  },
});
