import { Feather } from '@expo/vector-icons';
import { Pressable, View, StyleSheet } from 'react-native';

import { ProfileAvatar } from '@/components/ProfileAvatar';
import { Text } from '@/components/ui/Text';
import { radii, spacing, touchTarget, useTheme } from '@/theme';

export function ProfileHeader({
  gameName,
  tagLine,
  profileIconId,
  level,
  summaryLine,
  favorite,
  onToggleFavorite,
}: {
  gameName: string;
  tagLine: string;
  profileIconId?: number;
  level?: number;
  /** 이름 아래 한 줄 요약 (예: 'KR 서버 · 최근 9판 67% 승률') */
  summaryLine?: string;
  favorite: boolean;
  onToggleFavorite: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <ProfileAvatar iconId={profileIconId} size={60} level={level} />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text variant="h1" numberOfLines={1} style={styles.name}>
            {gameName}
          </Text>
          <Text variant="bodyStrong" color="textMuted">
            #{tagLine}
          </Text>
        </View>
        {summaryLine ? (
          <Text variant="caption" color="textSecondary" tabular numberOfLines={1}>
            {summaryLine}
          </Text>
        ) : null}
      </View>
      <Pressable
        onPress={onToggleFavorite}
        accessibilityRole="button"
        accessibilityLabel={favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}
        accessibilityState={{ selected: favorite }}
        style={({ pressed }) => [
          styles.favBtn,
          {
            backgroundColor: favorite ? colors.highlightSurface : colors.surface,
          },
          pressed && { opacity: 0.75 },
        ]}
      >
        <Feather
          name="star"
          size={18}
          color={favorite ? colors.highlight : colors.textMuted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: { flex: 1, gap: 2 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  name: { flexShrink: 1 },
  favBtn: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
