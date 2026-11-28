import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchArticles } from '../api/newsApi';
import { ErrorView } from '../components/ErrorView';
import { NewsCard } from '../components/NewsCard';
import { SearchBar } from '../components/SearchBar';
import { COLORS, RADII, SPACING } from '../theme/tokens';
import type { Article, HomeScreenProps } from '../types';
import { filterArticlesByTitle } from '../utils/filterArticles';

type FetchMode = 'initial' | 'refresh';

export function HomeScreen({ navigation }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRequestRef = useRef<AbortController | null>(null);

  const runFetch = useCallback((mode: FetchMode) => {
    activeRequestRef.current?.abort();
    const controller = new AbortController();
    activeRequestRef.current = controller;

    fetchArticles({ signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }
        setError(null);
        setArticles(data);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Something went wrong while fetching news. Please try again.';
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          if (mode === 'initial') {
            setLoading(false);
          } else {
            setRefreshing(false);
          }
        }
      });
  }, []);

  useEffect(() => {
    runFetch('initial');

    return () => {
      activeRequestRef.current?.abort();
    };
  }, [runFetch]);

  const handleRetry = useCallback(() => {
    const mode: FetchMode = articles.length > 0 ? 'refresh' : 'initial';
    setError(null);
    if (mode === 'initial') {
      setLoading(true);
    } else {
      setRefreshing(true);
    }
    runFetch(mode);
  }, [articles.length, runFetch]);

  const handleRefresh = useCallback(() => {
    setError(null);
    setRefreshing(true);
    runFetch('refresh');
  }, [runFetch]);

  const handleArticlePress = useCallback(
    (article: Article) => {
      navigation.navigate('Detail', { article });
    },
    [navigation],
  );

  const filteredArticles = useMemo(
    () => filterArticlesByTitle(articles, searchQuery),
    [articles, searchQuery],
  );

  const hasActiveFilter = searchQuery.trim().length > 0;

  const summaryLabel = useMemo(() => {
    if (hasActiveFilter) {
      return `Showing ${filteredArticles.length} of ${articles.length} stories`;
    }
    return `${articles.length} ${articles.length === 1 ? 'story' : 'stories'} • Latest Edition`;
  }, [articles.length, filteredArticles.length, hasActiveFilter]);

  const renderItem = useCallback(
    ({ item }: { item: Article }) => <NewsCard article={item} onPress={handleArticlePress} />,
    [handleArticlePress],
  );

  const keyExtractor = useCallback((item: Article) => String(item.id), []);

  if (loading && articles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Fetching latest headlines...</Text>
      </View>
    );
  }

  if (error && articles.length === 0) {
    return <ErrorView message={error} onRetry={handleRetry} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <Text style={styles.summaryLabel}>{summaryLabel}</Text>
      </View>

      {error && articles.length > 0 ? (
        <View style={styles.inlineErrorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={COLORS.accent} />
          <Text style={styles.inlineErrorText} numberOfLines={2}>
            {error}
          </Text>
          <Pressable
            onPress={handleRetry}
            accessibilityRole="button"
            accessibilityLabel="Retry refreshing articles"
            style={({ pressed }) => [styles.inlineRetryButton, pressed && styles.pressed]}
          >
            <Text style={styles.inlineRetryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filteredArticles}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.listContent,
          filteredArticles.length === 0 && styles.emptyListContent,
          { paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.sm },
        ]}
        ItemSeparatorComponent={ListItemSeparator}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBadge}>
              <Ionicons name="search-outline" size={28} color={COLORS.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>
              {hasActiveFilter ? 'No matching headlines' : 'No stories available'}
            </Text>
            <Text style={styles.emptyMessage}>
              {hasActiveFilter
                ? `No articles matched "${searchQuery.trim()}". Try another keyword.`
                : 'Pull down to refresh the feed.'}
            </Text>
            {hasActiveFilter ? (
              <Pressable
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search query"
                style={({ pressed }) => [styles.clearFilterButton, pressed && styles.pressed]}
              >
                <Text style={styles.clearFilterText}>Clear Search</Text>
              </Pressable>
            ) : null}
          </View>
        }
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.accent}
            colors={[COLORS.accent]}
          />
        }
      />
    </View>
  );
}

function ListItemSeparator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  searchSection: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.accentSoft,
    borderBottomWidth: 1,
    borderBottomColor: '#FECDCA',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.accentDark,
  },
  inlineRetryButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.accent,
  },
  inlineRetryText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  listContent: {
    padding: SPACING.lg,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: SPACING.md,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
  },
  emptyIconBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  clearFilterButton: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  clearFilterText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  pressed: {
    opacity: 0.75,
  },
});
