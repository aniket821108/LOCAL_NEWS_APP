import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '../context/ThemeContext';
import { RADII, SPACING } from '../theme/tokens';
import { triggerSelectionHaptic } from '../utils/haptics';

export interface CategoryChipItem<T extends string> {
  key: T;
  label: string;
}

interface CategoryChipsProps<T extends string> {
  items: readonly CategoryChipItem<T>[];
  selected: T;
  onSelect: (key: T) => void;
}

export function CategoryChips<T extends string>({
  items,
  selected,
  onSelect,
}: CategoryChipsProps<T>) {
  const { colors } = useAppTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {items.map((item) => {
        const isActive = item.key === selected;
        return (
          <Pressable
            key={item.key}
            onPress={() => {
              triggerSelectionHaptic();
              onSelect(item.key);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isActive ? colors.accent : colors.surface,
                borderColor: isActive ? colors.accent : colors.border,
              },
              pressed && styles.chipPressed,
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: isActive ? colors.white : colors.textSecondary },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  chip: {
    paddingHorizontal: SPACING.md + 2,
    paddingVertical: SPACING.xs + 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
