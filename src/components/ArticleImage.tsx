import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useState } from 'react';
import { Image, type ImageStyle, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { COLORS, SPACING } from '../theme/tokens';

interface ArticleImageProps {
  uri: string;
  containerStyle?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  fallbackLabel?: string;
  iconSize?: number;
}

export function ArticleImage({
  uri,
  containerStyle,
  imageStyle,
  fallbackLabel = 'LokalNews Dispatch',
  iconSize = 32,
}: ArticleImageProps) {
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [uri]);

  const showImage = Boolean(uri) && !hasImageError;

  return (
    <View style={[styles.container, containerStyle]}>
      {showImage ? (
        <Image
          source={{ uri }}
          style={[styles.image, imageStyle]}
          resizeMode="cover"
          onError={() => setHasImageError(true)}
        />
      ) : (
        <View style={styles.fallback}>
          <Ionicons name="newspaper-outline" size={iconSize} color={COLORS.textMuted} />
          <Text style={styles.fallbackText}>{fallbackLabel}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: COLORS.surfaceMuted,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    backgroundColor: COLORS.surfaceMuted,
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
});
