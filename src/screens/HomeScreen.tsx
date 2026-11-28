import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchArticles } from '../api/newsApi';
import { NewsCard } from '../components/NewsCard';
import { COLORS, SPACING } from '../theme/tokens';
import type { Article } from '../types';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [articles, setArticles] = useState<Article[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadArticles = useCallback(async (signal?: AbortSignal) => {
    const data = await fetchArticles({ signal });
    setArticles(data);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadArticles(controller.signal).catch((error: unknown) => {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      // Error state UI is wired in the next milestone.
      console.warn('Failed to fetch initial articles:', error);
    });

    return () => {
      controller.abort();
    };
  }, [loadArticles]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadArticles();
    } catch (error) {
      console.warn('Failed to refresh articles:', error);
    } finally {
      setRefreshing(false);
    }
  }, [loadArticles]);

  const handleArticlePress = useCallback((_article: Article) => {
    // Navigation to DetailScreen is wired in the next milestone.
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Article }) => <NewsCard article={item} onPress={handleArticlePress} />,
    [handleArticlePress],
  );

  const keyExtractor = useCallback((item: Article) => String(item.id), []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.brandAccentDot} />
          <Text style={styles.brandTitle}>LokalNews</Text>
        </View>
        <Text style={styles.brandSubtitle}>Latest dispatches & curated local headlines</Text>
      </View>

      <FlatList
        data={articles}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Math.max(insets.bottom, SPACING.lg) + SPACING.sm },
        ]}
        ItemSeparatorComponent={ListItemSeparator}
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
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandAccentDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.accent,
  },
  brandTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.4,
  },
  brandSubtitle: {
    marginTop: 2,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  listContent: {
    padding: SPACING.lg,
  },
  separator: {
    height: SPACING.md,
  },
});
