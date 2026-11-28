import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { loadStoredThemeMode, saveStoredThemeMode } from '../storage/appStorage';
import { DARK_COLORS, LIGHT_COLORS } from '../theme/tokens';
import type { ThemeColors, ThemeMode } from '../types';

interface ThemeContextValue {
  themeMode: ThemeMode;
  resolvedScheme: 'light' | 'dark';
  isDark: boolean;
  colors: ThemeColors;
  navigationTheme: Theme;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    let active = true;
    loadStoredThemeMode()
      .then((stored) => {
        if (active && stored) {
          setThemeModeState(stored);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    void saveStoredThemeMode(mode);
  }, []);

  const resolvedScheme: 'light' | 'dark' =
    themeMode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : themeMode;
  const isDark = resolvedScheme === 'dark';
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  const navigationTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accent,
      },
    };
  }, [colors, isDark]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeMode,
      resolvedScheme,
      isDark,
      colors,
      navigationTheme,
      setThemeMode,
    }),
    [colors, isDark, navigationTheme, resolvedScheme, setThemeMode, themeMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return ctx;
}
