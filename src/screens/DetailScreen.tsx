import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useCallback, useMemo } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ArticleImage } from '../components/ArticleImage';
import { CARD_SHADOW, COLORS, RADII, SPACING } from '../theme/tokens';
import type { DetailScreenProps } from '../types';
import { formatFullPublishedDate } from '../utils/date';

export function DetailScreen({ route }: DetailScreenProps) {
  const { article } = route.params;
  const insets = useSafeAreaInsets();

  const formattedDate = useMemo(
    () => formatFullPublishedDate(article.published_at),
    [article.published_at],
  );

  const authorNames = useMemo(() => {
    if (!article.authors || article.authors.length === 0) {
      return '';
    }
    return article.authors
      .map((author) => author.name?.trim())
      .filter((name): name is string => Boolean(name))
      .join(', ');
  }, [article.authors]);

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

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{
        paddingBottom: Math.max(insets.bottom, SPACING.xl) + SPACING.md,
      }}
      showsVerticalScrollIndicator={false}
    >
      <ArticleImage
        uri={article.image_url}
        containerStyle={styles.heroImage}
        iconSize={40}
      />

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceText}>{article.news_site}</Text>
          </View>
          <Text style={styles.dateText}>{formattedDate}</Text>
        </View>

        <Text style={styles.title}>{article.title}</Text>

        {authorNames ? (
          <View style={styles.authorRow}>
            <Ionicons name="person-circle-outline" size={16} color={COLORS.textMuted} />
            <Text style={styles.authorText}>By {authorNames}</Text>
          </View>
        ) : null}

        <View style={styles.divider} />

        <Text style={styles.summary}>
          {article.summary || 'Open the full article below to read the complete story.'}
        </Text>

        <Pressable
          onPress={handleOpenArticle}
          accessibilityRole="link"
          accessibilityLabel={`Read full article on ${article.news_site}`}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}
        >
          <Text style={styles.ctaText}>Read Full Article</Text>
          <Ionicons name="open-outline" size={18} color={COLORS.white} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  heroImage: {
    height: 248,
  },
  body: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  sourceBadge: {
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 1,
    borderRadius: RADII.sm,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    lineHeight: 31,
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: SPACING.sm,
  },
  authorText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textMuted,
    flexShrink: 1,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  summary: {
    fontSize: 16,
    lineHeight: 26,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xxl,
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.accent,
    paddingVertical: SPACING.md + 2,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADII.md,
    ...CARD_SHADOW,
  },
  ctaButtonPressed: {
    backgroundColor: COLORS.accentDark,
    transform: [{ scale: 0.99 }],
  },
  ctaText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});
