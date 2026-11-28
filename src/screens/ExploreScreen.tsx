import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchArticles } from '../api/newsApi';
import { EmptyState } from '../components/EmptyState';
import { NewsCard } from '../components/NewsCard';
import { SearchBar } from '../components/SearchBar';
import { getArticleStorageKey } from '../context/BookmarksContext';
import { useNewsFeed } from '../context/NewsContext';
import { useAppTheme } from '../context/ThemeContext';
import { ICON_SIZES, RADII, SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { Article, ExploreScreenProps } from '../types';
import { filterArticlesByQuery, getSearchSuggestions } from '../utils/filterArticles';
import { triggerSelectionHaptic } from '../utils/haptics';

const DISCOVER_TOPICS = [
  'SpaceX',
  'NASA',
  'ISRO',
  'Artemis',
  'Starship',
  'Mars',
  'Satellites',
  'ESA',
] as const;

export function ExploreScreen({ navigation, route }: ExploreScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const {
    allArticlesPool,
    featured,
    publishers,
    searchHistory,
    addSearchHistory,
    removeSearchHistoryItem,
    clearSearchHistory,
  } = useNewsFeed();

  const [query, setQuery] = useState(route.params?.initialQuery ?? '');
  const [selectedPublisher, setSelectedPublisher] = useState<string>(
    route.params?.initialPublisher ?? 'All',
  );
  const [remoteResults, setRemoteResults] = useState<Article[] | null>(null);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [remoteError, setRemoteError] = useState<string | null>(null);

  const remoteRequestRef = useRef<AbortController | null>(null);

  const publisherOptions = useMemo(() => {
    const preferredOrder = [
      'NASA',
      'SpaceNews',
      'Spaceflight Now',
      'NASASpaceflight',
      'European Spaceflight',
      'ESA',
      'Arstechnica',
      'Blue Origin',
      'CNBC',
    ];
    const available = new Set(publishers);
    const prioritized = preferredOrder.filter((name) => available.has(name));
    const remaining = publishers.filter((name) => !prioritized.includes(name)).slice(0, 6);
    return ['All', ...prioritized, ...remaining];
  }, [publishers]);

  const executeRemoteFilter = useCallback((nextQuery: string, nextPublisher: string) => {
    const cleanedQuery = nextQuery.trim();
    const hasPublisher = nextPublisher !== 'All';

    if (!cleanedQuery && !hasPublisher) {
      remoteRequestRef.current?.abort();
      setRemoteResults(null);
      setSearchingRemote(false);
      setRemoteError(null);
      return;
    }

    remoteRequestRef.current?.abort();
    const controller = new AbortController();
    remoteRequestRef.current = controller;

    setSearchingRemote(true);
    setRemoteError(null);

    fetchArticles({
      limit: 20,
      search: cleanedQuery || undefined,
      newsSite: hasPublisher ? nextPublisher : undefined,
      signal: controller.signal,
    })
      .then((results) => {
        if (!controller.signal.aborted) {
          setRemoteResults(results);
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
          return;
        }
        setRemoteResults(null);
        setRemoteError(
          err instanceof Error && err.message
            ? err.message
            : 'Unable to fetch remote search results; showing local matches.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearchingRemote(false);
        }
      });
  }, []);

  useEffect(() => {
    return () => {
      remoteRequestRef.current?.abort();
    };
  }, []);

  const handleQueryChange = useCallback(
    (next: string) => {
      setQuery(next);
      if (!next.trim() && selectedPublisher === 'All') {
        remoteRequestRef.current?.abort();
        setRemoteResults(null);
        setSearchingRemote(false);
        setRemoteError(null);
      }
    },
    [selectedPublisher],
  );

  const handleSubmitSearch = useCallback(() => {
    const cleaned = query.trim();
    if (cleaned) {
      addSearchHistory(cleaned);
    }
    executeRemoteFilter(cleaned, selectedPublisher);
  }, [addSearchHistory, executeRemoteFilter, query, selectedPublisher]);

  const handleTopicPress = useCallback(
    (topic: string) => {
      triggerSelectionHaptic();
      setQuery(topic);
      addSearchHistory(topic);
      executeRemoteFilter(topic, selectedPublisher);
    },
    [addSearchHistory, executeRemoteFilter, selectedPublisher],
  );

  const handleHistoryPress = useCallback(
    (term: string) => {
      triggerSelectionHaptic();
      setQuery(term);
      executeRemoteFilter(term, selectedPublisher);
    },
    [executeRemoteFilter, selectedPublisher],
  );

  const handlePublisherPress = useCallback(
    (publisher: string) => {
      triggerSelectionHaptic();
      setSelectedPublisher(publisher);
      executeRemoteFilter(query, publisher);
    },
    [executeRemoteFilter, query],
  );

  const localFiltered = useMemo(() => {
    const byPublisher =
      selectedPublisher === 'All'
        ? allArticlesPool
        : allArticlesPool.filter((item) => item.news_site === selectedPublisher);
    return filterArticlesByQuery(byPublisher, query);
  }, [allArticlesPool, query, selectedPublisher]);

  const displayArticles = useMemo(() => {
    if (remoteResults !== null) {
      return remoteResults;
    }
    if (!query.trim() && selectedPublisher === 'All') {
      return featured.length > 0 ? featured : allArticlesPool.slice(0, 10);
    }
    return localFiltered;
  }, [allArticlesPool, featured, localFiltered, query, remoteResults, selectedPublisher]);

  const suggestions = useMemo(
    () => (query.trim().length > 0 && remoteResults === null ? getSearchSuggestions(allArticlesPool, query, 4) : []),
    [allArticlesPool, query, remoteResults],
  );

  const handleArticlePress = useCallback(
    (article: Article) => {
      if (query.trim()) {
        addSearchHistory(query.trim());
      }
      navigation.navigate('Detail', { article });
    },
    [addSearchHistory, navigation, query],
  );

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <View style={styles.cardRow}>
        <NewsCard article={item} onPress={handleArticlePress} variant="compact" />
      </View>
    ),
    [handleArticlePress],
  );

  const isFiltered = query.trim().length > 0 || selectedPublisher !== 'All';

  const listHeader = (
    <View style={styles.sections}>
      {searchHistory.length > 0 ? (
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Searches</Text>
            <Pressable onPress={clearSearchHistory} hitSlop={8}>
              <Text style={[styles.clearText, { color: colors.accent }]}>Clear</Text>
            </Pressable>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalChips}
          >
            {searchHistory.map((term) => (
              <View
                key={term}
                style={[
                  styles.historyChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Pressable onPress={() => handleHistoryPress(term)} style={styles.historyChipLabel}>
                  <Ionicons name="time-outline" size={13} color={colors.textMuted} />
                  <Text style={[styles.chipText, { color: colors.textPrimary }]}>{term}</Text>
                </Pressable>
                <Pressable
                  onPress={() => removeSearchHistoryItem(term)}
                  hitSlop={6}
                  accessibilityLabel={`Remove ${term} from search history`}
                >
                  <Ionicons name="close" size={14} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Trending Topics</Text>
          <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>Tap to search API</Text>
        </View>
        <View style={styles.wrapChips}>
          {DISCOVER_TOPICS.map((topic) => {
            const active = query.trim().toLowerCase() === topic.toLowerCase();
            return (
              <Pressable
                key={topic}
                onPress={() => handleTopicPress(topic)}
                style={({ pressed }) => [
                  styles.topicChip,
                  {
                    backgroundColor: active ? colors.accentSoft : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.topicChipText,
                    { color: active ? colors.accent : colors.textSecondary },
                  ]}
                >
                  # {topic}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionBlock}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Verified Publishers</Text>
          <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>
            {publishers.length} sources
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalChips}
        >
          {publisherOptions.map((publisher) => {
            const active = selectedPublisher === publisher;
            return (
              <Pressable
                key={publisher}
                onPress={() => handlePublisherPress(publisher)}
                style={({ pressed }) => [
                  styles.publisherChip,
                  {
                    backgroundColor: active ? colors.accent : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? colors.white : colors.textSecondary },
                  ]}
                >
                  {publisher === 'All' ? 'All Sources' : publisher}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <View style={[styles.sectionHeader, styles.resultsHeader]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          {isFiltered ? 'Discovery Results' : 'Popular & Featured Picks'}
        </Text>
        <View style={styles.resultsMeta}>
          {searchingRemote ? (
            <ActivityIndicator size="small" color={colors.accent} />
          ) : (
            <Text style={[styles.sectionCaption, { color: colors.textMuted }]}>
              {displayArticles.length} {displayArticles.length === 1 ? 'story' : 'stories'}
            </Text>
          )}
        </View>
      </View>

      {remoteError ? (
        <View
          style={[
            styles.remoteErrorPill,
            { backgroundColor: colors.warningSoft, borderColor: colors.border },
          ]}
        >
          <Ionicons name="information-circle-outline" size={16} color={colors.warning} />
          <Text style={[styles.remoteErrorText, { color: colors.warning }]}>{remoteError}</Text>
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>Explore</Text>
        <Text style={[styles.screenSubtitle, { color: colors.textMuted }]}>
          Search topics, filter publishers, and discover stories
        </Text>

        <View style={styles.searchRow}>
          <View style={styles.searchInputWrap}>
            <SearchBar
              value={query}
              onChangeText={handleQueryChange}
              onSubmitEditing={handleSubmitSearch}
              placeholder="Search topics, rockets, agencies..."
            />
          </View>
          <Pressable
            onPress={handleSubmitSearch}
            accessibilityRole="button"
            accessibilityLabel="Run search"
            style={({ pressed }) => [
              styles.searchSubmitBtn,
              { backgroundColor: colors.accent },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="arrow-forward" size={ICON_SIZES.md} color={colors.white} />
          </Pressable>
        </View>

        {suggestions.length > 0 ? (
          <View
            style={[
              styles.suggestionsCard,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            {suggestions.map((suggestion) => (
              <Pressable
                key={suggestion}
                onPress={() => handleTopicPress(suggestion)}
                style={[styles.suggestionItem, { borderBottomColor: colors.borderSubtle }]}
              >
                <Ionicons name="search-outline" size={14} color={colors.textMuted} />
                <Text style={[styles.suggestionText, { color: colors.textPrimary }]} numberOfLines={1}>
                  {suggestion}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>

      <FlatList
        data={displayArticles}
        renderItem={renderItem}
        keyExtractor={(item) => `explore-${getArticleStorageKey(item)}`}
        ListHeaderComponent={listHeader}
        ItemSeparatorComponent={ListSeparator}
        ListEmptyComponent={
          searchingRemote ? undefined : (
            <EmptyState
              icon="compass-outline"
              title="No matching stories found"
              message="Try a broader keyword or reset the publisher filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setQuery('');
                setSelectedPublisher('All');
                setRemoteResults(null);
                setRemoteError(null);
              }}
            />
          )
        }
        contentContainerStyle={styles.listContent}
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        removeClippedSubviews={Platform.OS === 'android'}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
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
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    gap: SPACING.xs,
  },
  screenTitle: {
    ...TYPOGRAPHY.h1,
  },
  screenSubtitle: {
    fontSize: 13,
    marginBottom: SPACING.xs,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  searchInputWrap: {
    flex: 1,
  },
  searchSubmitBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionsCard: {
    marginTop: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  suggestionItem: {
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
  sections: {
    gap: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionBlock: {
    gap: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
  },
  sectionCaption: {
    ...TYPOGRAPHY.caption,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '700',
  },
  horizontalChips: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  wrapChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  historyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  historyChipLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topicChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  topicChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  publisherChip: {
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  resultsHeader: {
    marginTop: SPACING.xs,
  },
  resultsMeta: {
    minWidth: 40,
    alignItems: 'flex-end',
  },
  remoteErrorPill: {
    marginHorizontal: SPACING.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  remoteErrorText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  cardRow: {
    paddingHorizontal: SPACING.lg,
  },
  listContent: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  separator: {
    height: SPACING.md,
  },
  pressed: {
    opacity: 0.85,
  },
});
