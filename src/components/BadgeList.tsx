import { View, StyleSheet } from 'react-native';

import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/lib/badges';
import { spacing, useTheme } from '@/theme';

/**
 * 매치 뱃지 표시.
 * 알약 나열을 피하고, 핵심 뱃지 1개만 마이크로 태그로 세우고 나머지는 middot 텍스트로 묶는다.
 */
export function BadgeList({
  badges,
  align = 'left',
}: {
  badges: Badge[];
  align?: 'left' | 'right';
}) {
  const { colors } = useTheme();
  if (badges.length === 0) return null;

  const primary = badges.find((b) => b.highlight) ?? badges[0];
  const rest = badges.filter((b) => b !== primary).slice(0, 2);

  if (align === 'right') {
    return (
      <View style={styles.rightWrap}>
        <Pill
          label={primary.label}
          color={primary.highlight ? colors.highlight : colors.textSecondary}
          surface={primary.highlight ? colors.highlightSurface : colors.chipBg}
        />
        {rest.length > 0 ? (
          <Text variant="micro" color="textMuted" numberOfLines={1} style={styles.restText}>
            {rest.map((b) => b.label).join(' · ')}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.inlineWrap}>
      <Pill
        label={primary.label}
        color={primary.highlight ? colors.highlight : colors.textSecondary}
        surface={primary.highlight ? colors.highlightSurface : colors.chipBg}
      />
      {badges.length > 1 ? (
        <Text variant="caption" color="textSecondary" numberOfLines={1} style={{ flexShrink: 1 }}>
          {badges
            .filter((b) => b !== primary)
            .map((b) => b.label)
            .join(' · ')}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rightWrap: {
    alignItems: 'flex-end',
    gap: 3,
    maxWidth: 96,
  },
  inlineWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  restText: {
    fontSize: 10,
    lineHeight: 13,
    fontWeight: '500',
  },
});
