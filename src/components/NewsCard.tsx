import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo, useCallback, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { useBookmarks } from '../context/BookmarksContext';
import { useAppTheme } from '../context/ThemeContext';
import { getCardShadow, ICON_SIZES, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { Article } from '../types';
import { formatPublishedDate } from '../utils/date';
import { getCategoryLabel } from '../utils/filterArticles';
import { formatReadingTime } from '../utils/readingTime';
import { shareArticle } from '../utils/shareArticle';
import { ArticleImage } from './ArticleImage';

export type NewsCardVariant = 'featured' | 'standard' | 'compact';

interface NewsCardProps {
  article: Article;
  onPress: (article: Article) => void;
  variant?: NewsCardVariant;
  showBookmarkAction?: boolean;
  showShareAction?: boolean;
}

function NewsCardComponent({
  article,
  onPress,
  variant = 'standard',
  showBookmarkAction = true,
  showShareAction = true,
}: NewsCardProps) {
  const { colors, isDark } = useAppTheme();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const [bookmarkScale] = useState(() => new Animated.Value(1));

  const saved = isBookmarked(article);
  const formattedDate = formatPublishedDate(article.published_at);
  const readingTime = formatReadingTime(article);
  const categoryLabel = getCategoryLabel(article);
  const cardShadow = getCardShadow(isDark);

  const handleBookmarkPress = useCallback(() => {
    Animated.sequence([
      Animated.spring(bookmarkScale, {
        toValue: 1.24,
        speed: 45,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.spring(bookmarkScale, {
        toValue: 1,
        speed: 35,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start();
    toggleBookmark(article);
  }, [article, bookmarkScale, toggleBookmark]);

  const handleSharePress = useCallback(() => {
    void shareArticle(article);
  }, [article]);

  const actionButtons = (
    <View style={styles.actionsRow}>
      {showBookmarkAction ? (
        <Pressable
          onPress={handleBookmarkPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove bookmark' : 'Save article'}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
        >
          <Animated.View style={{ transform: [{ scale: bookmarkScale }] }}>
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={ICON_SIZES.md}
              color={saved ? colors.accent : colors.textMuted}
            />
          </Animated.View>
        </Pressable>
      ) : null}

      {showShareAction ? (
        <Pressable
          onPress={handleSharePress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Share ${article.title}`}
          style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
        >
          <Ionicons name="share-social-outline" size={ICON_SIZES.md} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );

  if (variant === 'compact') {
    return (
      <Pressable
        onPress={() => onPress(article)}
        accessibilityRole="button"
        accessibilityLabel={`${article.title}, from ${article.news_site}, ${formattedDate}`}
        style={({ pressed }) => [
          styles.card,
          styles.compactCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
          cardShadow,
          pressed && styles.cardPressed,
        ]}
      >
        <View style={styles.compactLeft}>
          <View style={styles.compactMeta}>
            <Text style={[styles.compactSource, { color: colors.accent }]} numberOfLines={1}>
              {article.news_site}
            </Text>
            <Text style={[styles.dot, { color: colors.textMuted }]}>•</Text>
            <Text style={[styles.metaMuted, { color: colors.textMuted }]}>{formattedDate}</Text>
          </View>

          <Text style={[styles.compactTitle, { color: colors.textPrimary }]} numberOfLines={2}>
            {article.title}
          </Text>

          <View style={styles.compactFooter}>
            <View style={styles.readTimeRow}>
              <Ionicons name="book-outline" size={12} color={colors.textMuted} />
              <Text style={[styles.metaMuted, { color: colors.textMuted }]}>{readingTime}</Text>
            </View>
            {actionButtons}
          </View>
        </View>

        <ArticleImage
          uri={article.image_url}
          containerStyle={styles.compactImage}
          iconSize={ICON_SIZES.lg}
        />
      </Pressable>
    );
  }

  const isFeatured = variant === 'featured';

  return (
    <Pressable
      onPress={() => onPress(article)}
      accessibilityRole="button"
      accessibilityLabel={`${article.title}, from ${article.news_site}, ${formattedDate}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.borderSubtle,
        },
        cardShadow,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.coverWrapper}>
        <ArticleImage
          uri={article.image_url}
          containerStyle={isFeatured ? styles.featuredImage : styles.standardImage}
        />
        <View style={[styles.categoryPill, { backgroundColor: colors.surface }]}>
          <View style={[styles.categoryDot, { backgroundColor: colors.accent }]} />
          <Text style={[styles.categoryText, { color: colors.textPrimary }]}>{categoryLabel}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View style={[styles.sourceBadge, { backgroundColor: colors.accentSoft }]}>
            <Text style={[styles.sourceText, { color: colors.accent }]} numberOfLines={1}>
              {article.news_site}
            </Text>
          </View>

          <View style={styles.dateRow}>
            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.metaMuted, { color: colors.textMuted }]}>{formattedDate}</Text>
          </View>
        </View>

        <Text
          style={[
            isFeatured ? styles.featuredTitle : styles.standardTitle,
            { color: colors.textPrimary },
          ]}
          numberOfLines={3}
        >
          {article.title}
        </Text>

        {isFeatured && article.summary ? (
          <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>
            {article.summary}
          </Text>
        ) : null}

        <View style={[styles.footerRow, { borderTopColor: colors.borderSubtle }]}>
          <View style={styles.readTimeRow}>
            <Ionicons name="book-outline" size={13} color={colors.textMuted} />
            <Text style={[styles.metaMuted, { color: colors.textMuted }]}>{readingTime}</Text>
          </View>
          {actionButtons}
        </View>
      </View>
    </Pressable>
  );
}

export const NewsCard = memo(NewsCardComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.93,
    transform: [{ scale: 0.99 }],
  },
  coverWrapper: {
    position: 'relative',
  },
  featuredImage: {
    height: 212,
  },
  standardImage: {
    height: 178,
  },
  categoryPill: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.pill,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  categoryText: {
    ...TYPOGRAPHY.overline,
    fontSize: 10,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  sourceBadge: {
    flexShrink: 1,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '700',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaMuted: {
    fontSize: 12,
    fontWeight: '500',
  },
  featuredTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 19,
    lineHeight: 26,
  },
  standardTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    lineHeight: 23,
  },
  summary: {
    ...TYPOGRAPHY.body,
    lineHeight: 21,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.xs,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
  },
  readTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  actionButton: {
    padding: SPACING.xs,
    borderRadius: RADII.sm,
  },
  actionPressed: {
    opacity: 0.65,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: SPACING.md,
  },
  compactLeft: {
    flex: 1,
    gap: 6,
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  compactSource: {
    fontSize: 12,
    fontWeight: '700',
    flexShrink: 1,
  },
  dot: {
    fontSize: 12,
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  compactFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  compactImage: {
    width: 92,
    height: 92,
    borderRadius: RADII.md,
  },
});
