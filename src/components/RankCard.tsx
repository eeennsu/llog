import { View, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { tierColor, tierMonogram, tierRankLabel, winRate } from '@/lib/lol';
import { LeagueEntryDto } from '@/types/riot';
import { radii, spacing, useTheme, withAlpha } from '@/theme';

export type RankStatus = 'loading' | 'error' | 'success';

/**
 * 주/부 비대칭 랭크 요약 (시안 1).
 * 솔로 랭크를 티어 모노그램과 함께 왼쪽 중심으로 세우고, 자유 랭크는 오른쪽에 낮춘다.
 */
export function RankOverview({
  solo,
  flex,
  status = 'success',
}: {
  solo?: LeagueEntryDto;
  flex?: LeagueEntryDto;
  status?: RankStatus;
}) {
  const { colors, isDark } = useTheme();

  if (status === 'loading') {
    return (
      <View style={styles.row} accessible accessibilityLabel="랭크 불러오는 중">
        <View style={styles.soloWrap}>
          <View style={[styles.monogram, { backgroundColor: colors.surfaceSunken }]} />
          <View style={styles.soloText}>
            <View style={[styles.skeleton, { width: 48, height: 12, backgroundColor: colors.surfaceSunken }]} />
            <View style={[styles.skeleton, { width: 96, height: 22, backgroundColor: colors.surfaceSunken }]} />
            <View style={[styles.skeleton, { width: 72, height: 14, backgroundColor: colors.surfaceSunken }]} />
          </View>
        </View>
        <View style={styles.flexWrap}>
          <View style={[styles.skeleton, { width: 28, height: 12, backgroundColor: colors.surfaceSunken }]} />
          <View style={[styles.skeleton, { width: 64, height: 16, backgroundColor: colors.surfaceSunken }]} />
          <View style={[styles.skeleton, { width: 38, height: 12, backgroundColor: colors.surfaceSunken }]} />
        </View>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View style={styles.row}>
        <View style={styles.soloWrap}>
          <View style={[styles.monogram, { backgroundColor: colors.chipBg }]}>
            <Text variant="title" color="textMuted" style={styles.monogramText}>
              -
            </Text>
          </View>
          <View style={styles.soloText}>
            <Text variant="micro" color="textMuted">
              솔로 랭크
            </Text>
            <Text variant="bodyStrong" color="textSecondary">
              불러오지 못함
            </Text>
            <Text variant="micro" color="textMuted">
              당겨서 새로고침
            </Text>
          </View>
        </View>
      </View>
    );
  }

  const soloColor = solo ? tierColor(solo.tier) : colors.textMuted;
  const soloTint = solo ? withAlpha(soloColor, isDark ? 0.16 : 0.12) : colors.chipBg;
  const soloWr = solo ? winRate(solo.wins, solo.losses) : 0;

  return (
    <View style={styles.row}>
      <View
        style={styles.soloWrap}
        accessible
        accessibilityLabel={
          solo
            ? `솔로 랭크 ${tierRankLabel(solo.tier, solo.rank)}, ${solo.leaguePoints} LP, ${solo.wins}승 ${solo.losses}패, 승률 ${soloWr}%`
            : '솔로 랭크 언랭'
        }
      >
        <View style={[styles.monogram, { backgroundColor: soloTint }]}>
          <Text variant="title" color={soloColor} tabular style={styles.monogramText}>
            {solo ? tierMonogram(solo.tier, solo.rank) : '-'}
          </Text>
        </View>
        <View style={styles.soloText}>
          <Text variant="micro" color="textMuted">
            솔로 랭크
          </Text>
          <Text variant="h2" numberOfLines={1} style={styles.soloTier}>
            {solo ? tierRankLabel(solo.tier, solo.rank) : '언랭'}
          </Text>
          <Text variant="caption" color="textSecondary" tabular numberOfLines={1}>
            {solo ? `${solo.leaguePoints} LP · ${soloWr}%` : '배치 기록 없음'}
          </Text>
        </View>
      </View>

      <View
        style={styles.flexWrap}
        accessible
        accessibilityLabel={
          flex
            ? `자유 랭크 ${tierRankLabel(flex.tier, flex.rank)}, ${flex.leaguePoints} LP, ${flex.wins}승 ${flex.losses}패, 승률 ${winRate(flex.wins, flex.losses)}%`
            : '자유 랭크 언랭'
        }
      >
        <Text variant="micro" color="textMuted">
          자유
        </Text>
        <Text variant="bodyStrong" color="textSecondary" numberOfLines={1}>
          {flex ? tierRankLabel(flex.tier, flex.rank) : '언랭'}
        </Text>
        {flex ? (
          <Text variant="micro" color="textMuted" tabular>
            {flex.leaguePoints} LP
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  soloWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
    minWidth: 0,
  },
  monogram: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monogramText: {
    fontSize: 17,
    lineHeight: 20,
    fontWeight: '800',
  },
  soloText: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  soloTier: {
    fontSize: 19,
    lineHeight: 24,
  },
  flexWrap: {
    alignItems: 'flex-end',
    gap: 2,
  },
  skeleton: {
    borderRadius: radii.sm,
  },
});
