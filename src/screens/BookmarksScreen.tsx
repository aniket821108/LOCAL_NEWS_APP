import React, { useCallback, useMemo, useState } from 'react';
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '../components/EmptyState';
import { NewsCard } from '../components/NewsCard';
import { SearchBar } from '../components/SearchBar';
import { getArticleStorageKey, useBookmarks } from '../context/BookmarksContext';
import { useAppTheme } from '../context/ThemeContext';
import { SPACING, TYPOGRAPHY } from '../theme/tokens';
import type { Article, BookmarksScreenProps } from '../types';
import { filterArticlesByQuery } from '../utils/filterArticles';

export function BookmarksScreen({ navigation }: BookmarksScreenProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { bookmarks, clearAllBookmarks } = useBookmarks();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBookmarks = useMemo(
    () => filterArticlesByQuery(bookmarks, searchQuery),
    [bookmarks, searchQuery],
  );

  const handleClearAll = useCallback(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm('Remove all saved articles from Bookmarks?')) {
        clearAllBookmarks();
      }
      return;
    }

    Alert.alert(
      'Clear Bookmarks',
      'Remove all saved articles from your reading list?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearAllBookmarks },
      ],
    );
  }, [clearAllBookmarks]);

  const handleArticlePress = useCallback(
    (article: Article) => {
      navigation.navigate('Detail', { article });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <View style={styles.cardRow}>
        <NewsCard article={item} onPress={handleArticlePress} variant="compact" />
      </View>
    ),
    [handleArticlePress],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Bookmarks</Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {bookmarks.length} {bookmarks.length === 1 ? 'saved story' : 'saved stories'} • Offline ready
            </Text>
          </View>

          {bookmarks.length > 0 ? (
            <Pressable
              onPress={handleClearAll}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear all saved bookmarks"
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={[styles.clearText, { color: colors.accent }]}>Clear All</Text>
            </Pressable>
          ) : null}
        </View>

        {bookmarks.length > 0 ? (
          <View style={styles.searchWrap}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Filter saved stories..."
            />
          </View>
        ) : null}
      </View>

      <FlatList
        data={filteredBookmarks}
        renderItem={renderItem}
        keyExtractor={(item) => `bookmark-${getArticleStorageKey(item)}`}
        ItemSeparatorComponent={ListSeparator}
        ListEmptyComponent={
          bookmarks.length === 0 ? (
            <EmptyState
              icon="bookmark-outline"
              title="No saved stories yet"
              message="Tap the bookmark icon on any article card or reader screen to save it for offline reading."
              actionLabel="Browse Headlines"
              onAction={() => navigation.navigate('HomeTab')}
            />
          ) : (
            <EmptyState
              icon="search-outline"
              title="No matching saved stories"
              message={`No bookmarked stories matched "${searchQuery.trim()}".`}
              actionLabel="Clear Search"
              onAction={() => setSearchQuery('')}
            />
          )
        }
        contentContainerStyle={[
          styles.listContent,
          filteredBookmarks.length === 0 && styles.emptyContainer,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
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
    gap: SPACING.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.h1,
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
  },
  searchWrap: {
    marginTop: 2,
  },
  listContent: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  cardRow: {
    paddingHorizontal: SPACING.lg,
  },
  separator: {
    height: SPACING.md,
  },
  pressed: {
    opacity: 0.7,
  },
});
