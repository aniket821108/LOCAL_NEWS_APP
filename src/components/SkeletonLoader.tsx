import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useAppTheme } from '../context/ThemeContext';
import { RADII, SPACING } from '../theme/tokens';

function SkeletonCard({ isFeatured = false }: { isFeatured?: boolean }) {
  const { colors } = useAppTheme();
  const [pulseAnim] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.95,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [pulseAnim]);

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
      ]}
    >
      <Animated.View
        style={[
          styles.imagePlaceholder,
          {
            height: isFeatured ? 200 : 168,
            backgroundColor: colors.skeletonBase,
            opacity: pulseAnim,
          },
        ]}
      />
      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Animated.View
            style={[
              styles.pill,
              { backgroundColor: colors.skeletonBase, opacity: pulseAnim },
            ]}
          />
          <Animated.View
            style={[
              styles.dateBar,
              { backgroundColor: colors.skeletonBase, opacity: pulseAnim },
            ]}
          />
        </View>
        <Animated.View
          style={[
            styles.titleLineLong,
            { backgroundColor: colors.skeletonBase, opacity: pulseAnim },
          ]}
        />
        <Animated.View
          style={[
            styles.titleLineShort,
            { backgroundColor: colors.skeletonBase, opacity: pulseAnim },
          ]}
        />
      </View>
    </View>
  );
}

export function SkeletonLoader() {
  return (
    <View style={styles.container}>
      <SkeletonCard isFeatured />
      <SkeletonCard />
      <SkeletonCard />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imagePlaceholder: {
    width: '100%',
  },
  body: {
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pill: {
    width: 96,
    height: 22,
    borderRadius: RADII.sm,
  },
  dateBar: {
    width: 58,
    height: 14,
    borderRadius: RADII.sm,
  },
  titleLineLong: {
    width: '100%',
    height: 18,
    borderRadius: RADII.sm,
    marginTop: 4,
  },
  titleLineShort: {
    width: '72%',
    height: 18,
    borderRadius: RADII.sm,
  },
});
