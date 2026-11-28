import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useBookmarks } from '../context/BookmarksContext';
import { useNewsFeed } from '../context/NewsContext';
import { useAppTheme } from '../context/ThemeContext';
import { getCardShadow, ICON_SIZES, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { ProfileScreenProps, ThemeMode } from '../types';
import { formatPublishedDate } from '../utils/date';
import { triggerSelectionHaptic } from '../utils/haptics';

const THEME_OPTIONS: readonly {
  mode: ThemeMode;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  {
    mode: 'system',
    label: 'System Default',
    description: 'Automatically matches your device appearance',
    icon: 'phone-portrait-outline',
  },
  {
    mode: 'light',
    label: 'Light Editorial',
    description: 'Crisp bright paper canvas with dark ink',
    icon: 'sunny-outline',
  },
  {
    mode: 'dark',
    label: 'Dark Night Reader',
    description: 'Low-glare charcoal palette for night reading',
    icon: 'moon-outline',
  },
];

export function ProfileScreen({ navigation }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, themeMode, setThemeMode } = useAppTheme();
  const { bookmarks } = useBookmarks();
  const {
    allArticlesPool,
    searchHistory,
    isOffline,
    lastSyncedAt,
    refreshing,
    refreshFeed,
    clearCachedData,
  } = useNewsFeed();

  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const handleSelectTheme = useCallback(
    (mode: ThemeMode) => {
      triggerSelectionHaptic();
      setThemeMode(mode);
    },
    [setThemeMode],
  );

  const handleClearCache = useCallback(async () => {
    const performClear = async () => {
      await clearCachedData();
      setCacheNotice('Offline article cache and search history cleared.');
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm('Clear cached stories and search history? Bookmarks will stay saved.')) {
        await performClear();
      }
      return;
    }

    Alert.alert(
      'Clear Cache & History',
      'Cached feed articles and recent search history will be cleared. Saved bookmarks remain intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear Cache', style: 'destructive', onPress: () => void performClear() },
      ],
    );
  }, [clearCachedData]);

  const cardShadow = getCardShadow(isDark);

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profile & Settings</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
          Customize reading appearance, cache, and app preferences
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: SPACING.xxl + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
            cardShadow,
          ]}
        >
          <View style={styles.profileTop}>
            <View style={[styles.avatarBadge, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name="newspaper" size={ICON_SIZES.xl} color={colors.accent} />
            </View>
            <View style={styles.profileText}>
              <Text style={[styles.profileName, { color: colors.textPrimary }]}>LocalNews Reader</Text>
              <Text style={[styles.profileCaption, { color: colors.textMuted }]}>
                Personal edition • On-device storage
              </Text>
            </View>
            <View
              style={[
                styles.networkBadge,
                { backgroundColor: isOffline ? colors.warningSoft : colors.successSoft },
              ]}
            >
              <Text
                style={[
                  styles.networkText,
                  { color: isOffline ? colors.warning : colors.success },
                ]}
              >
                {isOffline ? 'Offline' : 'Online'}
              </Text>
            </View>
          </View>

          <View style={[styles.statsRow, { borderTopColor: colors.borderSubtle }]}>
            <Pressable
              onPress={() => navigation.navigate('BookmarksTab')}
              style={styles.statCell}
            >
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>{bookmarks.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Saved</Text>
            </Pressable>

            <View style={[styles.statDivider, { backgroundColor: colors.borderSubtle }]} />

            <View style={styles.statCell}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {allArticlesPool.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Loaded Stories</Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: colors.borderSubtle }]} />

            <View style={styles.statCell}>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {searchHistory.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Searches</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Appearance</Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              cardShadow,
            ]}
          >
            {THEME_OPTIONS.map((option, index) => {
              const selected = themeMode === option.mode;
              const isLast = index === THEME_OPTIONS.length - 1;
              return (
                <Pressable
                  key={option.mode}
                  onPress={() => handleSelectTheme(option.mode)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={({ pressed }) => [
                    styles.settingRow,
                    !isLast && { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle },
                    pressed && styles.pressed,
                  ]}
                >
                  <View
                    style={[
                      styles.settingIconBox,
                      {
                        backgroundColor: selected ? colors.accentSoft : colors.surfaceMuted,
                      },
                    ]}
                  >
                    <Ionicons
                      name={option.icon}
                      size={ICON_SIZES.md}
                      color={selected ? colors.accent : colors.textSecondary}
                    />
                  </View>

                  <View style={styles.settingInfo}>
                    <Text style={[styles.settingTitle, { color: colors.textPrimary }]}>
                      {option.label}
                    </Text>
                    <Text style={[styles.settingDescription, { color: colors.textMuted }]}>
                      {option.description}
                    </Text>
                  </View>

                  <Ionicons
                    name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={ICON_SIZES.lg}
                    color={selected ? colors.accent : colors.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Data & Cache</Text>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              cardShadow,
            ]}
          >
            <View style={[styles.settingRow, { borderBottomWidth: 1, borderBottomColor: colors.borderSubtle }]}>
              <View style={[styles.settingIconBox, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="sync-outline" size={ICON_SIZES.md} color={colors.textSecondary} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.textPrimary }]}>Last Feed Sync</Text>
                <Text style={[styles.settingDescription, { color: colors.textMuted }]}>
                  {lastSyncedAt ? formatPublishedDate(lastSyncedAt) : 'Not synced yet'}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  setCacheNotice(null);
                  refreshFeed();
                }}
                disabled={refreshing}
                style={({ pressed }) => [
                  styles.smallActionBtn,
                  { backgroundColor: colors.accentSoft },
                  pressed && styles.pressed,
                ]}
              >
                {refreshing ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Text style={[styles.smallActionText, { color: colors.accent }]}>Sync Now</Text>
                )}
              </Pressable>
            </View>

            <Pressable
              onPress={() => void handleClearCache()}
              style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}
            >
              <View style={[styles.settingIconBox, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="trash-outline" size={ICON_SIZES.md} color={colors.accent} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[styles.settingTitle, { color: colors.textPrimary }]}>
                  Clear Cached Articles & History
                </Text>
                <Text style={[styles.settingDescription, { color: colors.textMuted }]}>
                  Frees offline feed storage while preserving saved bookmarks
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={ICON_SIZES.md} color={colors.textMuted} />
            </Pressable>
          </View>

          {cacheNotice ? (
            <Text style={[styles.noticeText, { color: colors.success }]}>{cacheNotice}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>About & Privacy</Text>
          <View
            style={[
              styles.card,
              styles.aboutCard,
              { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
              cardShadow,
            ]}
          >
            <Text style={[styles.aboutHeading, { color: colors.textPrimary }]}>LocalNews v1.0.0</Text>
            <Text style={[styles.aboutBody, { color: colors.textSecondary }]}>
              LocalNews currently streams verified articles, analysis blogs, and mission reports from the Spaceflight News API v4, with a modular provider layer ready for future regional news integrations.
            </Text>
            <View style={[styles.privacyDivider, { backgroundColor: colors.borderSubtle }]} />
            <Text style={[styles.aboutHeading, { color: colors.textPrimary }]}>Privacy</Text>
            <Text style={[styles.aboutBody, { color: colors.textSecondary }]}>
              No account or tracking is required. Your saved bookmarks, reading theme preference, search history, and offline feed cache stay stored locally on your device.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
  },
  headerTitle: {
    ...TYPOGRAPHY.h1,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: SPACING.xl,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  avatarBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
  },
  profileCaption: {
    fontSize: 13,
    marginTop: 2,
  },
  networkBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.pill,
  },
  networkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: SPACING.md,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    paddingHorizontal: 2,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md + 2,
    gap: SPACING.md,
  },
  settingIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingDescription: {
    fontSize: 12,
    lineHeight: 17,
  },
  smallActionBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.sm,
    minWidth: 78,
    alignItems: 'center',
  },
  smallActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  noticeText: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 4,
  },
  aboutCard: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  aboutHeading: {
    fontSize: 15,
    fontWeight: '700',
  },
  aboutBody: {
    fontSize: 13,
    lineHeight: 20,
  },
  privacyDivider: {
    height: 1,
    marginVertical: SPACING.xs,
  },
  pressed: {
    opacity: 0.78,
  },
});
