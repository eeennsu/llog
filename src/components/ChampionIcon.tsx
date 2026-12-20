import { Image } from 'expo-image';
import { View, StyleSheet } from 'react-native';

import { championIconUrl } from '@/api/ddragon';
import { Text } from '@/components/ui/Text';
import { useStaticData } from '@/hooks/useStaticData';
import { radii, useTheme } from '@/theme';

type Props = {
  /** match-v5 의 championName (이미 이미지 id, 예: 'Aatrox') */
  championName?: string;
  /** 숙련도 등에서 오는 numeric championId */
  championKey?: number;
  size?: number;
  /** 챔피언 레벨 배지 */
  level?: number;
  rounded?: boolean;
};

export function ChampionIcon({
  championName,
  championKey,
  size = 48,
  level,
  rounded,
}: Props) {
  const { colors } = useTheme();
  const { data } = useStaticData();

  let imageId = championName;
  if (!imageId && data && championKey !== undefined) {
    imageId = data.champions[String(championKey)]?.id;
  }
  const uri = data && imageId ? championIconUrl(data.version, imageId) : undefined;
  const borderRadius = rounded ? size / 2 : radii.md;

  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={uri ? { uri } : undefined}
        style={[
          styles.icon,
          { width: size, height: size, borderRadius, backgroundColor: colors.surfaceSunken },
        ]}
        contentFit="cover"
        transition={120}
      />
      {level !== undefined ? (
        <View style={[styles.levelBadge, { backgroundColor: colors.text }]}>
          <Text variant="micro" color={colors.bg} tabular style={styles.levelText}>
            {level}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    overflow: 'hidden',
  },
  levelBadge: {
    position: 'absolute',
    bottom: -3,
    left: -3,
    minWidth: 16,
    paddingHorizontal: 3,
    borderRadius: 4,
    alignItems: 'center',
  },
  levelText: {
    fontSize: 9,
    lineHeight: 12,
    fontWeight: '700',
  },
});
