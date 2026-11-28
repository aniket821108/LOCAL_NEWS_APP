import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArticleImage } from '../components/ArticleImage';
import { NewsCard } from '../components/NewsCard';
import { getArticleStorageKey, useBookmarks } from '../context/BookmarksContext';
import { useNewsFeed } from '../context/NewsContext';
import { useAppTheme } from '../context/ThemeContext';
import { getCardShadow, ICON_SIZES, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { Article, DetailScreenProps } from '../types';
import { formatFullPublishedDate } from '../utils/date';
import { findRelatedArticles, getCategoryLabel } from '../utils/filterArticles';
import { formatReadingTime } from '../utils/readingTime';
import { shareArticle } from '../utils/shareArticle';

export function DetailScreen({ navigation, route }: DetailScreenProps) {
  const { article, relatedArticles: passedRelated } = route.params;
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { allArticlesPool } = useNewsFeed();

  const [scrollProgress, setScrollProgress] = useState(0);

  const saved = isBookmarked(article);
  const formattedDate = useMemo(
    () => formatFullPublishedDate(article.published_at),
    [article.published_at],
  );
  const readingTime = useMemo(() => formatReadingTime(article), [article]);
  const categoryLabel = useMemo(() => getCategoryLabel(article), [article]);

  const authorNames = useMemo(() => {
    if (!article.authors || article.authors.length === 0) {
      return '';
    }
    return article.authors
      .map((author) => author.name?.trim())
      .filter((name): name is string => Boolean(name))
      .join(', ');
  }, [article.authors]);

  const relatedArticles = useMemo(() => {
    if (passedRelated && passedRelated.length > 0) {
      return passedRelated;
    }
    return findRelatedArticles(article, allArticlesPool, 3);
  }, [allArticlesPool, article, passedRelated]);

  const handleShare = useCallback(() => {
    void shareArticle(article);
  }, [article]);

  const handleToggleBookmark = useCallback(() => {
    toggleBookmark(article);
  }, [article, toggleBookmark]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <Pressable
            onPress={handleToggleBookmark}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark article'}
            style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
          >
            <Ionicons
              name={saved ? 'bookmark' : 'bookmark-outline'}
              size={ICON_SIZES.lg}
              color={saved ? colors.accent : colors.textPrimary}
            />
          </Pressable>
          <Pressable
            onPress={handleShare}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Share article"
            style={({ pressed }) => [styles.headerIconBtn, pressed && styles.pressed]}
          >
            <Ionicons name="share-social-outline" size={ICON_SIZES.lg} color={colors.textPrimary} />
          </Pressable>
        </View>
      ),
    });
  }, [colors.accent, colors.textPrimary, handleShare, handleToggleBookmark, navigation, saved]);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const maxScroll = contentSize.height - layoutMeasurement.height;
    if (maxScroll <= 0) {
      setScrollProgress(1);
      return;
    }
    const ratio = Math.min(1, Math.max(0, contentOffset.y / maxScroll));
    setScrollProgress(ratio);
  }, []);

  const handleOpenArticle = useCallback(async () => {
    const targetUrl = article.url?.trim();
    if (!targetUrl || !/^https?:\/\//i.test(targetUrl)) {
      Alert.alert('Link Unavailable', 'This article does not have a valid external URL.');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(targetUrl);
      if (!supported) {
        Alert.alert('Unable to Open Link', 'Your device cannot open this article link.');
        return;
      }
      await Linking.openURL(targetUrl);
    } catch {
      Alert.alert('Unable to Open Link', 'Something went wrong while opening the article.');
    }
  }, [article.url]);

  const handleRelatedPress = useCallback(
    (related: Article) => {
      navigation.push('Detail', { article: related });
    },
    [navigation],
  );

  return (
    <View style={[styles.wrapper, { backgroundColor: colors.surface }]}>
      <View style={[styles.progressTrack, { backgroundColor: colors.borderSubtle }]}>
        <View
          style={[
            styles.progressFill,
            {
              backgroundColor: colors.accent,
              width: `${Math.round(scrollProgress * 100)}%`,
            },
          ]}
        />
      </View>

      <ScrollView
        style={[styles.container, { backgroundColor: colors.surface }]}
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.lg,
        }}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.readingColumn}>
          <ArticleImage
            uri={article.image_url}
            containerStyle={styles.heroImage}
            iconSize={40}
          />

          <View style={styles.body}>
            <View style={styles.badgesRow}>
              <View style={[styles.sourceBadge, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.sourceText, { color: colors.accent }]}>{article.news_site}</Text>
              </View>

              <View style={[styles.kindBadge, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.kindText, { color: colors.textSecondary }]}>
                  {categoryLabel}
                </Text>
              </View>

              <View style={styles.readTimePill}>
                <Ionicons name="book-outline" size={13} color={colors.textMuted} />
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{readingTime}</Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.textPrimary }]}>{article.title}</Text>

            <View style={styles.bylineContainer}>
              {authorNames ? (
                <View style={styles.bylineRow}>
                  <Ionicons name="person-circle-outline" size={16} color={colors.textMuted} />
                  <Text style={[styles.metaText, { color: colors.textMuted }]}>By {authorNames}</Text>
                </View>
              ) : null}

              <View style={styles.bylineRow}>
                <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.metaText, { color: colors.textMuted }]}>{formattedDate}</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <Text style={[styles.summary, { color: colors.textSecondary }]}>
              {article.summary || 'Open the full article below to read the complete story.'}
            </Text>

            <View style={styles.quickActionBar}>
              <Pressable
                onPress={handleToggleBookmark}
                accessibilityRole="button"
                accessibilityLabel={saved ? 'Remove bookmark' : 'Save story'}
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    backgroundColor: saved ? colors.accentSoft : colors.background,
                    borderColor: saved ? colors.accent : colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={ICON_SIZES.md}
                  color={saved ? colors.accent : colors.textPrimary}
                />
                <Text
                  style={[
                    styles.secondaryButtonText,
                    { color: saved ? colors.accent : colors.textPrimary },
                  ]}
                >
                  {saved ? 'Saved' : 'Save Story'}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleShare}
                accessibilityRole="button"
                accessibilityLabel="Share article"
                style={({ pressed }) => [
                  styles.secondaryButton,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="share-social-outline" size={ICON_SIZES.md} color={colors.textPrimary} />
                <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>Share</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleOpenArticle}
              accessibilityRole="link"
              accessibilityLabel={`Read full article on ${article.news_site}`}
              style={({ pressed }) => [
                styles.ctaButton,
                { backgroundColor: colors.accent },
                getCardShadow(isDark),
                pressed && styles.ctaButtonPressed,
              ]}
            >
              <Text style={[styles.ctaText, { color: colors.white }]}>Read Full Article</Text>
              <Ionicons name="open-outline" size={ICON_SIZES.md} color={colors.white} />
            </Pressable>
          </View>

          {relatedArticles.length > 0 ? (
            <View style={[styles.relatedSection, { borderTopColor: colors.border }]}>
              <Text style={[styles.relatedHeading, { color: colors.textPrimary }]}>
                Related Stories
              </Text>
              <View style={styles.relatedList}>
                {relatedArticles.map((related) => (
                  <NewsCard
                    key={`related-${getArticleStorageKey(related)}`}
                    article={related}
                    onPress={handleRelatedPress}
                    variant="compact"
                  />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  progressTrack: {
    height: 3,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
  container: {
    flex: 1,
  },
  readingColumn: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  headerIconBtn: {
    padding: 4,
  },
  heroImage: {
    height: 256,
  },
  body: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sourceBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.sm,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '700',
  },
  kindBadge: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.sm,
  },
  kindText: {
    fontSize: 12,
    fontWeight: '600',
  },
  readTimePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  title: {
    ...TYPOGRAPHY.display,
    fontSize: 24,
    lineHeight: 32,
  },
  bylineContainer: {
    marginTop: SPACING.md,
    gap: 6,
  },
  bylineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  divider: {
    height: 1,
    marginVertical: SPACING.lg,
  },
  summary: {
    fontSize: 17,
    lineHeight: 28,
    marginBottom: SPACING.xl,
  },
  quickActionBar: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingVertical: SPACING.md + 3,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.md,
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
  },
  relatedSection: {
    marginTop: SPACING.xxl,
    paddingTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
    borderTopWidth: 1,
    gap: SPACING.md,
  },
  relatedHeading: {
    ...TYPOGRAPHY.h2,
  },
  relatedList: {
    gap: SPACING.md,
  },
  pressed: {
    opacity: 0.75,
  },
});
