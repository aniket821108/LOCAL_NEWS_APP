import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArticleImage } from '../components/ArticleImage';
import { CategoryChips, type CategoryChipItem } from '../components/CategoryChips';
import { EmptyState } from '../components/EmptyState';
import { ErrorView } from '../components/ErrorView';
import { NewsCard } from '../components/NewsCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { SearchBar } from '../components/SearchBar';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { getArticleStorageKey } from '../context/BookmarksContext';
import { useNewsFeed } from '../context/NewsContext';
import { useAppTheme } from '../context/ThemeContext';
import { getCardShadow, ICON_SIZES, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { Article, FeedCategory, HomeScreenProps } from '../types';
import { formatEditionBannerDate, formatPublishedDate, getGreetingByHour } from '../utils/date';
import { filterArticlesByTitle, getSearchSuggestions } from '../utils/filterArticles';

const CATEGORY_ITEMS: readonly CategoryChipItem<FeedCategory>[] = [
  { key: 'All', label: 'All News' },
  { key: 'Featured', label: 'Featured' },
  { key: 'Blogs', label: 'Analysis & Blogs' },
  { key: 'Reports', label: 'Mission Reports' },
  { key: 'Agencies', label: 'Space Agencies' },
];

const AGENCY_SITES = new Set([
  'NASA',
  'ESA',
  'CNES',
  'Jet Propulsion Laboratory',
  'ISRO',
]);

export function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const {
    articles,
    featured,
    blogs,
    reports,
    allArticlesPool,
    loading,
    refreshing,
    error,
    isOffline,
    isShowingCachedData,
    lastSyncedAt,
    refreshFeed,
    retryFeed,
    addSearchHistory,
  } = useNewsFeed();

  const [selectedCategory, setSelectedCategory] = useState<FeedCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const greeting = getGreetingByHour();
  const editionDate = formatEditionBannerDate();

  const categoryArticles = useMemo(() => {
    switch (selectedCategory) {
      case 'Featured':
        return featured;
      case 'Blogs':
        return blogs;
      case 'Reports':
        return reports;
      case 'Agencies':
        return allArticlesPool.filter((item) => AGENCY_SITES.has(item.news_site));
      case 'All':
      default:
        return articles;
    }
  }, [allArticlesPool, articles, blogs, featured, reports, selectedCategory]);

  const normalizedQuery = searchQuery.trim();
  const isSearching = normalizedQuery.length > 0;

  const filteredArticles = useMemo(
    () => filterArticlesByTitle(categoryArticles, searchQuery),
    [categoryArticles, searchQuery],
  );

  const suggestions = useMemo(
    () => (isSearching ? getSearchSuggestions(categoryArticles, searchQuery, 4) : []),
    [categoryArticles, isSearching, searchQuery],
  );

  const breakingArticle = useMemo(() => articles[0] ?? null, [articles]);

  const leadFeatured = useMemo(() => {
    if (selectedCategory !== 'All' || isSearching) {
      return null;
    }
    const candidate = featured[0] ?? articles[1] ?? null;
    if (candidate && breakingArticle && getArticleStorageKey(candidate) === getArticleStorageKey(breakingArticle)) {
      return featured[1] ?? articles[1] ?? null;
    }
    return candidate;
  }, [articles, breakingArticle, featured, isSearching, selectedCategory]);

  const trendingArticles = useMemo(() => {
    if (selectedCategory !== 'All' || isSearching) {
      return [];
    }
    const excludedKeys = new Set<string>();
    if (leadFeatured) {
      excludedKeys.add(getArticleStorageKey(leadFeatured));
    }
    if (breakingArticle) {
      excludedKeys.add(getArticleStorageKey(breakingArticle));
    }
    const candidatePool = featured.length > 1 ? [...featured, ...blogs] : articles;
    const unique: Article[] = [];
    const seen = new Set<string>();
    for (const item of candidatePool) {
      const key = getArticleStorageKey(item);
      if (!excludedKeys.has(key) && !seen.has(key)) {
        seen.add(key);
        unique.push(item);
        if (unique.length >= 6) {
          break;
        }
      }
    }
    return unique;
  }, [articles, blogs, breakingArticle, featured, isSearching, leadFeatured, selectedCategory]);

  const feedListData = useMemo(() => {
    if (isSearching || selectedCategory !== 'All') {
      return filteredArticles;
    }
    if (!leadFeatured) {
      return filteredArticles;
    }
    const leadKey = getArticleStorageKey(leadFeatured);
    return filteredArticles.filter((item) => getArticleStorageKey(item) !== leadKey);
  }, [filteredArticles, isSearching, leadFeatured, selectedCategory]);

  const handleArticlePress = useCallback(
    (article: Article) => {
      if (isSearching) {
        addSearchHistory(normalizedQuery);
      }
      navigation.navigate('Detail', { article });
    },
    [addSearchHistory, isSearching, navigation, normalizedQuery],
  );

  const handleSearchSubmit = useCallback(() => {
    if (normalizedQuery) {
      addSearchHistory(normalizedQuery);
    }
  }, [addSearchHistory, normalizedQuery]);

  const handleSuggestionPress = useCallback(
    (title: string) => {
      setSearchQuery(title);
      addSearchHistory(title);
    },
    [addSearchHistory],
  );

  const renderTrendingItem = useCallback(
    ({ item }: { item: Article }) => (
      <Pressable
        onPress={() => handleArticlePress(item)}
        accessibilityRole="button"
        accessibilityLabel={`${item.title}, ${item.news_site}`}
        style={({ pressed }) => [
          styles.trendingCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.borderSubtle,
          },
          getCardShadow(isDark),
          pressed && styles.pressed,
        ]}
      >
        <ArticleImage uri={item.image_url} containerStyle={styles.trendingImage} />
        <View style={styles.trendingBody}>
          <View style={styles.trendingMeta}>
            <Text style={[styles.trendingSource, { color: colors.accent }]} numberOfLines={1}>
              {item.news_site}
            </Text>
            <Text style={[styles.trendingTime, { color: colors.textMuted }]}>
              {formatPublishedDate(item.published_at)}
            </Text>
          </View>
          <Text style={[styles.trendingTitle, { color: colors.textPrimary }]} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </Pressable>
    ),
    [colors, handleArticlePress, isDark],
  );

  const renderFeedItem = useCallback(
    ({ item }: { item: Article }) => (
      <View style={styles.feedCardPadding}>
        <NewsCard article={item} onPress={handleArticlePress} variant="standard" />
      </View>
    ),
    [handleArticlePress],
  );

  const keyExtractor = useCallback((item: Article) => getArticleStorageKey(item), []);

  const listHeader = useMemo(() => {
    if (isSearching || selectedCategory !== 'All') {
      return (
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            {isSearching
              ? `Search Results (${filteredArticles.length})`
              : CATEGORY_ITEMS.find((c) => c.key === selectedCategory)?.label ?? 'Stories'}
          </Text>
          <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>
            {filteredArticles.length} {filteredArticles.length === 1 ? 'story' : 'stories'}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.editorialHeader}>
        {breakingArticle ? (
          <Pressable
            onPress={() => handleArticlePress(breakingArticle)}
            accessibilityRole="button"
            accessibilityLabel={`Latest dispatch: ${breakingArticle.title}`}
            style={({ pressed }) => [
              styles.breakingStrip,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              getCardShadow(isDark),
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.breakingBadge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.breakingBadgeText, { color: colors.white }]}>BREAKING</Text>
            </View>
            <Text style={[styles.breakingText, { color: colors.textPrimary }]} numberOfLines={2}>
              {breakingArticle.title}
            </Text>
            <Ionicons name="chevron-forward" size={ICON_SIZES.sm} color={colors.textMuted} />
          </Pressable>
        ) : null}

        {leadFeatured ? (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Featured Story</Text>
              <Pressable onPress={() => setSelectedCategory('Featured')} hitSlop={8}>
                <Text style={[styles.seeAllText, { color: colors.accent }]}>See featured</Text>
              </Pressable>
            </View>
            <View style={styles.feedCardPadding}>
              <NewsCard article={leadFeatured} onPress={handleArticlePress} variant="featured" />
            </View>
          </View>
        ) : null}

        {trendingArticles.length > 0 ? (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeaderRow}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Trending Now</Text>
              <Pressable onPress={() => navigation.navigate('ExploreTab')} hitSlop={8}>
                <Text style={[styles.seeAllText, { color: colors.accent }]}>Explore topics</Text>
              </Pressable>
            </View>
            <FlatList
              horizontal
              data={trendingArticles}
              renderItem={renderTrendingItem}
              keyExtractor={(item) => `trending-${getArticleStorageKey(item)}`}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingListContent}
            />
          </View>
        ) : null}

        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Latest Dispatches</Text>
          <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>
            {feedListData.length} stories
          </Text>
        </View>
      </View>
    );
  }, [
    breakingArticle,
    colors,
    feedListData.length,
    filteredArticles.length,
    handleArticlePress,
    isDark,
    isSearching,
    leadFeatured,
    navigation,
    renderTrendingItem,
    selectedCategory,
    trendingArticles,
  ]);

  if (loading && articles.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View
          style={[
            styles.masthead,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <View style={styles.mastheadTop}>
            <View style={styles.brandRow}>
              <View style={[styles.brandDot, { backgroundColor: colors.accent }]} />
              <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>LocalNews</Text>
            </View>
            <Text style={[styles.editionText, { color: colors.textMuted }]}>{editionDate}</Text>
          </View>
          <Text style={[styles.greetingText, { color: colors.textSecondary }]}>
            {greeting} • Fetching latest headlines...
          </Text>
        </View>
        <SkeletonLoader />
      </View>
    );
  }

  if (error && articles.length === 0) {
    return <ErrorView message={error} onRetry={retryFeed} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View
        style={[
          styles.masthead,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.mastheadTop}>
          <View style={styles.brandRow}>
            <View style={[styles.brandDot, { backgroundColor: colors.accent }]} />
            <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>LocalNews</Text>
          </View>

          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: isOffline || isShowingCachedData ? colors.warningSoft : colors.successSoft,
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isOffline || isShowingCachedData ? colors.warning : colors.success,
                },
              ]}
            />
            <Text
              style={[
                styles.statusLabel,
                {
                  color: isOffline || isShowingCachedData ? colors.warning : colors.success,
                },
              ]}
            >
              {isOffline ? 'Offline' : isShowingCachedData ? 'Cached' : 'Live'}
            </Text>
          </View>
        </View>

        <Text style={[styles.greetingText, { color: colors.textMuted }]}>
          {greeting} • {editionDate}
        </Text>

        <View style={styles.searchWrapper}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
          />
        </View>

        {suggestions.length > 0 && filteredArticles.length > 1 ? (
          <View
            style={[
              styles.suggestionsBox,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
              },
            ]}
          >
            {suggestions.map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => handleSuggestionPress(suggestion)}
                style={({ pressed }) => [
                  styles.suggestionRow,
                  { borderBottomColor: colors.borderSubtle },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="search-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.suggestionText, { color: colors.textPrimary }]} numberOfLines={1}>
                  {suggestion}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={styles.chipsWrapper}>
          <CategoryChips
            items={CATEGORY_ITEMS}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </View>
      </View>

      <OfflineBanner
        isOffline={isOffline}
        isShowingCachedData={isShowingCachedData}
        error={error}
        lastSyncedAt={lastSyncedAt}
        onRetry={retryFeed}
      />

      <FlatList
        data={feedListData}
        renderItem={renderFeedItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={ListSeparator}
        ListEmptyComponent={
          <EmptyState
            icon={isSearching ? 'search-outline' : 'newspaper-outline'}
            title={isSearching ? 'No matching headlines' : 'No stories in this category'}
            message={
              isSearching
                ? `No headlines matched "${normalizedQuery}". Try another keyword or explore all topics.`
                : 'Pull down to refresh or switch back to All News.'
            }
            actionLabel={isSearching ? 'Clear Search' : 'Show All News'}
            onAction={() => {
              if (isSearching) {
                setSearchQuery('');
              } else {
                setSelectedCategory('All');
              }
            }}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          feedListData.length === 0 && styles.emptyListContent,
        ]}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshFeed}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
      />
    </View>
  );
}

function ListSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  masthead: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
  },
  mastheadTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  brandTitle: {
    ...TYPOGRAPHY.h1,
    fontSize: 22,
  },
  editionText: {
    ...TYPOGRAPHY.caption,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  greetingText: {
    fontSize: 13,
    fontWeight: '500',
    paddingHorizontal: SPACING.lg,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  searchWrapper: {
    paddingHorizontal: SPACING.lg,
  },
  suggestionsBox: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderBottomWidth: 1,
  },
  suggestionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  chipsWrapper: {
    marginTop: SPACING.sm,
  },
  editorialHeader: {
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  breakingStrip: {
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
    padding: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  breakingBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: RADII.sm,
  },
  breakingBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  breakingText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 18,
  },
  sectionBlock: {
    gap: SPACING.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xs,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h2,
  },
  sectionCaption: {
    ...TYPOGRAPHY.caption,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  feedCardPadding: {
    paddingHorizontal: SPACING.lg,
  },
  trendingListContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  trendingCard: {
    width: 256,
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  trendingImage: {
    height: 134,
  },
  trendingBody: {
    padding: SPACING.md,
    gap: 6,
  },
  trendingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.xs,
  },
  trendingSource: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  trendingTime: {
    fontSize: 11,
    fontWeight: '500',
  },
  trendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  listContent: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  separator: {
    height: SPACING.md,
  },
  pressed: {
    opacity: 0.85,
  },
});
