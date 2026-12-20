import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { radii, useTheme } from '@/theme';

/** 아이템/스펠/룬 등 작은 정사각 게임 아이콘 */
export function Sprite({
  uri,
  size = 24,
  rounded,
}: {
  uri?: string | null;
  size?: number;
  rounded?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Image
      source={uri ? { uri } : undefined}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: rounded ? size / 2 : radii.sm,
          backgroundColor: colors.surfaceSunken,
        },
      ]}
      contentFit="cover"
      transition={100}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
});
