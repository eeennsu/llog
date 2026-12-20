import { View, ViewProps, StyleSheet } from 'react-native';

import { radii, spacing, useTheme } from '@/theme';

export type CardProps = ViewProps & {
  /** 표면 단차: base(surface) | elevated */
  elevated?: boolean;
  padded?: boolean;
};

/** 테두리·그림자 없는 인셋 그룹 시트 컨테이너 */
export function Card({ elevated, padded = true, style, ...rest }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: elevated ? colors.surfaceElevated : colors.surface },
        padded && styles.padded,
        style,
      ]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  padded: {
    padding: spacing.lg,
  },
});
