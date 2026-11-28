import Ionicons from '@expo/vector-icons/Ionicons';
import React, { memo, useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { CARD_SHADOW, COLORS, RADII, SPACING } from '../theme/tokens';
import type { Article } from '../types';
import { formatPublishedDate } from '../utils/date';

interface NewsCardProps {
  article: Article;
  onPress: (article: Article) => void;
}

function NewsCardComponent({ article, onPress }: NewsCardProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [article.image_url]);

  const showImage = Boolean(article.image_url) && !hasImageError;
  const formattedDate = formatPublishedDate(article.published_at);

  return (
    <Pressable
      onPress={() => onPress(article)}
      accessibilityRole="button"
      accessibilityLabel={`${article.title}, from ${article.news_site}, ${formattedDate}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.imageContainer}>
        {showImage ? (
          <Image
            source={{ uri: article.image_url }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setHasImageError(true)}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons name="newspaper-outline" size={32} color={COLORS.textMuted} />
            <Text style={styles.imageFallbackText}>LokalNews Dispatch</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View style={styles.sourceBadge}>
            <Text style={styles.sourceText} numberOfLines={1}>
              {article.news_site}
            </Text>
          </View>

          <View style={styles.dateRow}>
            <Ionicons name="time-outline" size={13} color={COLORS.textMuted} />
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
        </View>

        <Text style={styles.title} numberOfLines={3}>
          {article.title}
        </Text>
      </View>
    </Pressable>
  );
}

export const NewsCard = memo(NewsCardComponent);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  imageContainer: {
    width: '100%',
    height: 184,
    backgroundColor: COLORS.surfaceMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surfaceMuted,
  },
  imageFallbackText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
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
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.sm,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textMuted,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 24,
    color: COLORS.textPrimary,
    letterSpacing: -0.2,
  },
});
