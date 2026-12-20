import { Image } from 'expo-image';
import { View, StyleSheet } from 'react-native';

import { profileIconUrl } from '@/api/ddragon';
import { Text } from '@/components/ui/Text';
import { useStaticData } from '@/hooks/useStaticData';
import { radii, useTheme } from '@/theme';

export function ProfileAvatar({
  iconId,
  size = 64,
  level,
}: {
  iconId?: number;
  size?: number;
  level?: number;
}) {
  const { colors } = useTheme();
  const { data } = useStaticData();
  const uri =
    data && iconId !== undefined ? profileIconUrl(data.version, iconId) : undefined;

  return (
    <View style={{ width: size, height: size }}>
      <Image
        source={uri ? { uri } : undefined}
        style={[
          styles.icon,
          {
            width: size,
            height: size,
            borderRadius: radii.md,
            backgroundColor: colors.surfaceSunken,
          },
        ]}
        contentFit="cover"
        transition={150}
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
    bottom: -5,
    alignSelf: 'center',
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radii.sm,
    alignItems: 'center',
  },
  levelText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '700',
  },
});
