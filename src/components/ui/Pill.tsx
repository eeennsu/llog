import { View, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { radii, spacing, useTheme } from '@/theme';

export type PillProps = {
  label: string;
  /** 텍스트 색 (기본 textSecondary) */
  color?: string;
  /** 채움 표면 색 (기본 chipBg) */
  surface?: string;
};

/** 테두리 없는 소형 마이크로 라벨 */
export function Pill({ label, color, surface }: PillProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: surface ?? colors.chipBg },
      ]}
    >
      <Text variant="micro" color={color ?? colors.textSecondary}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 6,
    paddingVertical: spacing.xxs,
    borderRadius: radii.sm,
    alignSelf: 'flex-start',
  },
});
