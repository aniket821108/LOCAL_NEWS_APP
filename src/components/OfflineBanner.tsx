import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '../context/ThemeContext';
import { ICON_SIZES, RADII, SPACING } from '../theme/tokens';
import { formatPublishedDate } from '../utils/date';

interface OfflineBannerProps {
  isOffline: boolean;
  isShowingCachedData: boolean;
  error: string | null;
  lastSyncedAt: string | null;
  onRetry: () => void;
}

export function OfflineBanner({
  isOffline,
  isShowingCachedData,
  error,
  lastSyncedAt,
  onRetry,
}: OfflineBannerProps) {
  const { colors } = useAppTheme();

  if (!isOffline && !error && !isShowingCachedData) {
    return null;
  }

  const syncedLabel = lastSyncedAt ? `Last synced ${formatPublishedDate(lastSyncedAt)}` : null;

  const message = isOffline
    ? `You're offline • Showing saved cache${syncedLabel ? ` (${syncedLabel})` : ''}`
    : error
      ? error
      : `Showing cached stories${syncedLabel ? ` • ${syncedLabel}` : ''}`;

  const isWarning = isOffline || isShowingCachedData;

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: isWarning ? colors.warningSoft : colors.accentSoft,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <Ionicons
        name={isOffline ? 'cloud-offline-outline' : 'alert-circle-outline'}
        size={ICON_SIZES.md}
        color={isWarning ? colors.warning : colors.accent}
      />
      <Text
        style={[
          styles.text,
          { color: isWarning ? colors.warning : colors.accentDark },
        ]}
        numberOfLines={2}
      >
        {message}
      </Text>
      <Pressable
        onPress={onRetry}
        accessibilityRole="button"
        accessibilityLabel="Retry loading live stories"
        style={({ pressed }) => [
          styles.retryButton,
          { backgroundColor: isWarning ? colors.warning : colors.accent },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.retryText, { color: colors.white }]}>Retry</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
  },
  text: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  retryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.sm,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.8,
  },
});
