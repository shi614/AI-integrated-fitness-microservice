import { createTheme } from '@mui/material/styles';

// Brand palette. The four base colours are used as surfaces; text on them is always
// `ink` (dark), which passes WCAG AA on every one of them. White text is never used on
// the palette colours (it fails contrast). The deeper `*Dark` shades are for coloured text.
export const colors = {
  rose: '#D8A2A2',
  blush: '#FFDCDC',
  cream: '#FFF9D6',
  sage: '#8EA66B',

  sageLight: '#E4ECD8',
  roseLight: '#F6E3E3',
  sageHover: '#A3B985',
  sageDark: '#55703A', // 5.3:1 on cream
  roseDark: '#9A5C5C', // 4.9:1 on cream
  ink: '#3B2F2F',
  inkMuted: '#6B5757',
  border: 'rgba(216, 162, 162, 0.45)',
};

const theme = createTheme({
  palette: {
    primary: { main: colors.sage, dark: colors.sageDark, contrastText: colors.ink },
    secondary: { main: colors.rose, dark: colors.roseDark, contrastText: colors.ink },
    background: { default: colors.cream, paper: '#FFFFFF' },
    text: { primary: colors.ink, secondary: colors.inkMuted },
    divider: colors.border,
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Segoe UI", system-ui, Roboto, "Helvetica Neue", Arial, sans-serif',
    h3: { fontWeight: 800, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: { backgroundColor: colors.rose, color: colors.ink },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: { border: `1px solid ${colors.border}` },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20 },
        // Keep dark text readable on hover: lighten instead of darkening the sage.
        containedPrimary: { '&:hover': { backgroundColor: colors.sageHover } },
        outlined: { borderWidth: 2, '&:hover': { borderWidth: 2 } },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 } },
    },
  },
});

export default theme;
