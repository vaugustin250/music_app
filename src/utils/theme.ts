// src/utils/theme.ts

export const colors = {
  primary: '#1ED760',       // Spotify Green
  primaryDim: '#1db954',
  background: '#121212',    // True Dark
  surface: '#282828',
  surfaceElevated: '#181818',
  surfaceHighlight: '#333333',
  tabBarBg: '#0b0b0b',
  textPrimary: '#FFFFFF',
  textSecondary: '#B3B3B3',
  textTertiary: '#7A7A7A',
  separator: '#282828',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  round: 9999,
};

export const typography = {
  largeTitle: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
  },
  title1: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  title2: {
    fontSize: 20,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  title3: {
    fontSize: 16,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 14,
    fontWeight: '400' as const,
  },
  bodyBold: {
    fontSize: 14,
    fontWeight: '600' as const,
  },
  callout: {
    fontSize: 12,
    fontWeight: '400' as const,
  },
  caption: {
    fontSize: 11,
    fontWeight: '400' as const,
  },
  captionBold: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
};
