import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Animated, type ImageStyle, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '../context/ThemeContext';
import { ICON_SIZES, SPACING } from '../theme/tokens';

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
  fallbackLabel = 'LocalNews Dispatch',
  iconSize = ICON_SIZES.xxl,
}: ArticleImageProps) {
  const { colors } = useAppTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const [loadedUri, setLoadedUri] = useState<string | null>(null);
  const [fadeAnim] = useState(() => new Animated.Value(1));

  const showImage = Boolean(uri) && failedUri !== uri;
  const isLoaded = loadedUri === uri;

  const handleLoadStart = () => {
    if (loadedUri !== uri) {
      fadeAnim.setValue(0.35);
    }
  };

  const handleLoadEnd = () => {
    setLoadedUri(uri);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surfaceMuted }, containerStyle]}>
      {showImage ? (
        <Animated.Image
          source={{ uri }}
          style={[styles.image, { opacity: isLoaded ? 1 : fadeAnim }, imageStyle]}
          resizeMode="cover"
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View style={[styles.fallback, { backgroundColor: colors.surfaceMuted }]}>
          <Ionicons name="newspaper-outline" size={iconSize} color={colors.textMuted} />
          <Text style={[styles.fallbackText, { color: colors.textMuted }]}>{fallbackLabel}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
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
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
