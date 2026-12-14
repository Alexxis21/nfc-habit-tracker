
export const lightColors = {
  primary: '#00bfa5',
  primaryDark: '#006b5c',
  primaryContainer: '#00473c',
  primaryLight: '#68fadd',
  onPrimary: '#FFFFFF',
  secondary: '#516161',
  secondaryContainer: '#d4e6e5',
  tertiary: '#546067',
  background: '#F8FAFB',
  surface: '#FFFFFF',
  surfaceContainer: '#ECEEEF',
  surfaceContainerHigh: '#E6E8E9',
  onSurface: '#191C1D',
  onSurfaceVariant: '#3C4A46',
  outline: '#6C7A76',
  outlineVariant: '#BBCAC4',
  error: '#BA1A1A',
  errorContainer: '#FFDAD6',
  success: '#00BFA5',
  successText: '#16A34A',
  info: '#0EA5E9',

  // turkusowe akcenty (karta NFC, aktywne elementy)
  accent: '#0F766E',
  accentText: '#115E59',
  accentSurface: '#F0FDFA',
  accentSurfaceStrong: '#CCFBF1',
  accentBorder: '#99F6E4',

  // kalendarze: od „nic” do „wszystko zrobione”
  heatNone: '#ECEEEF',
  heatLow: '#A7F3D0',
  heatHigh: '#00bfa5',
  heatFull: '#006B5C',
  heatOff: '#F8FAFC',
  heatFullText: '#FFFFFF',
  notification: '#E5484D',
};

export type ThemeColors = typeof lightColors;

export const darkColors: ThemeColors = {
  primary: '#00bfa5',
  primaryDark: '#5FE0C9',
  primaryContainer: '#00473c',
  primaryLight: '#68fadd',
  onPrimary: '#FFFFFF',
  secondary: '#B6CACA',
  secondaryContainer: '#1F3533',
  tertiary: '#BAC8CF',
  background: '#0F1214',
  surface: '#181C1E',
  surfaceContainer: '#23292B',
  surfaceContainerHigh: '#2C3335',
  onSurface: '#E3E6E7',
  onSurfaceVariant: '#B9C7C3',
  outline: '#899591',
  outlineVariant: '#3E4A47',
  error: '#FFB4AB',
  errorContainer: '#93000A',
  success: '#00BFA5',
  successText: '#4ADE80',
  info: '#38BDF8',

  accent: '#14B8A6',
  accentText: '#99F6E4',
  accentSurface: '#0B2E2A',
  accentSurfaceStrong: '#134E4A',
  accentBorder: '#1F5F58',

  heatNone: '#23292B',
  heatLow: '#134E4A',
  heatHigh: '#0D9488',
  heatFull: '#2DD4BF',
  heatOff: '#1A1D1F',
  heatFullText: '#0F1214',
  notification: '#E5484D',
};

export const theme = {
  colors: lightColors,
  fonts: {
    headline: 'System', 
    body: 'System',     
    label: 'System',    
  },
  spacing: {
    unit: 8,
    containerMargin: 24,
    gutter: 16,
    cardPadding: 20,
    stackGap: 12,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 16,
    xl: 24,
    full: 9999,
  },
  shadows: {
    card: {
      shadowColor: '#191C1D',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 3,
    },
    active: {
      shadowColor: '#00BFA5',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 5,
    },
  },
};