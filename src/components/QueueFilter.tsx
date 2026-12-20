import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { QUEUE_CATEGORIES, QueueCategoryKey } from '@/lib/stats';
import { radii, spacing, touchTarget, useTheme } from '@/theme';

type Props = {
  value: QueueCategoryKey;
  onChange: (key: QueueCategoryKey) => void;
};

/**
 * 큐 타입 필터. 테두리 알약 대신 가벼운 텍스트/면 칩으로 둔다.
 * 칩은 작게 보이되 터치 영역은 48dp 확보.
 */
export function QueueFilter({ value, onChange }: Props) {
  const { colors, isDark } = useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={styles.scroll}
      contentContainerStyle={styles.row}
    >
      {QUEUE_CATEGORIES.map((cat) => {
        const selected = cat.key === value;
        const selectedBg = isDark ? colors.highlightSurface : colors.surface;
        const selectedFg = isDark ? 'highlight' : 'text';
        return (
          <Pressable
            key={cat.key}
            onPress={() => onChange(cat.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${cat.label} 필터`}
            style={styles.hit}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected
                      ? selectedBg
                      : pressed
                        ? colors.hover
                        : colors.transparent,
                  },
                ]}
              >
                <Text
                  variant="caption"
                  color={selected ? selectedFg : 'textMuted'}
                  style={selected ? styles.selectedText : undefined}
                >
                  {cat.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginVertical: -spacing.sm },
  row: {
    gap: spacing.xs,
  },
  hit: {
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.md,
  },
  selectedText: {
    fontWeight: '700',
  },
});
