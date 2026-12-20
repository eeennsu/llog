import { Pressable, View, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { radii, spacing, touchTarget, useTheme } from '@/theme';

type Option<T extends string> = { key: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (key: T) => void;
};

/** C 레이아웃 캡슐형 뷰 전환 탭. 선택 탭만 채운 캡슐 */
export function SegmentedToggle<T extends string>({ options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {options.map((opt) => {
        const selected = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={styles.hit}
          >
            {({ pressed }) => (
              <View
                style={[
                  styles.capsule,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : pressed
                        ? colors.hover
                        : colors.surface,
                  },
                ]}
              >
                <Text
                  variant="bodyStrong"
                  color={selected ? 'onPrimary' : 'textSecondary'}
                  style={styles.label}
                >
                  {opt.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginVertical: -4,
  },
  hit: {
    minHeight: touchTarget,
    justifyContent: 'center',
  },
  capsule: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
  },
});
