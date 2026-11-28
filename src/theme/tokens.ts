import { Platform, type TextStyle, type ViewStyle } from 'react-native';

import type { ThemeColors } from '../types';

export const LIGHT_COLORS: ThemeColors = {
  background: '#F6F7F9',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EEF2F6',
  accent: '#D92D20',
  accentDark: '#B42318',
  accentSoft: '#FEF3F2',
  textPrimary: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  borderSubtle: '#EFF1F5',
  success: '#067647',
  successSoft: '#ECFDF3',
  warning: '#B54708',
  warningSoft: '#FFFAEB',
  white: '#FFFFFF',
  tabBarBackground: '#FFFFFF',
  tabBarBorder: '#E5E7EB',
  skeletonBase: '#E5E7EB',
  skeletonHighlight: '#F3F4F6',
};

export const DARK_COLORS: ThemeColors = {
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#1C222B',
  surfaceMuted: '#21262D',
  accent: '#F05248',
  accentDark: '#D92D20',
  accentSoft: '#2E1618',
  textPrimary: '#F3F4F6',
  textSecondary: '#C9D1D9',
  textMuted: '#8B949E',
  border: '#2D333B',
  borderSubtle: '#21262D',
  success: '#3FB950',
  successSoft: '#132A1B',
  warning: '#F0A842',
  warningSoft: '#2B2111',
  white: '#FFFFFF',
  tabBarBackground: '#161B22',
  tabBarBorder: '#21262D',
  skeletonBase: '#21262D',
  skeletonHighlight: '#2D333B',
};

/** Default light palette export retained for backwards compatibility. */
export const COLORS = LIGHT_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const ICON_SIZES = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 22,
  xl: 28,
  xxl: 34,
} as const;

export const TYPOGRAPHY: Record<
  'display' | 'h1' | 'h2' | 'h3' | 'bodyLarge' | 'body' | 'caption' | 'overline',
  TextStyle
> = {
  display: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 32,
    letterSpacing: -0.4,
  },
  h1: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
    letterSpacing: -0.35,
  },
  h2: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.25,
  },
  h3: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 26,
  },
  body: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 21,
  },
  caption: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  overline: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 14,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
};

export function getCardShadow(isDark: boolean): ViewStyle {
  if (isDark) {
    return Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
      default: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
      },
    });
  }

  return Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
    },
    android: {
      elevation: 2,
    },
    default: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 10,
    },
  });
}

export const CARD_SHADOW: ViewStyle = getCardShadow(false);
