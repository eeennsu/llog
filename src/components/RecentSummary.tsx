import { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

import { ChampionIcon } from '@/components/ChampionIcon';
import { Text } from '@/components/ui/Text';
import { useChampionName } from '@/hooks/useStaticData';
import { winRate } from '@/lib/lol';
import { aggregateChampionStats } from '@/lib/stats';
import { MatchDto } from '@/types/riot';
import { radii, spacing, useTheme } from '@/theme';

const TOP_CHAMPIONS = 3;

/**
 * 한눈 판정: 불러온 최근 전적의 승패·승률과 가장 많이 한 챔피언 3개.
 * 통합 랭크·폼 그룹 시트의 하단 구역으로 들어간다 (다시하기 제외).
 */
export function RecentSummary({
  matches,
  puuid,
  queueLabel,
  loading,
}: {
  matches: MatchDto[];
  puuid: string;
  queueLabel?: string;
  loading?: boolean;
}) {
  const { colors } = useTheme();
  const stats = useMemo(() => aggregateChampionStats(matches, puuid), [matches, puuid]);
  const championName = useChampionName();
  const wins = stats.reduce((sum, s) => sum + s.wins, 0);
  const losses = stats.reduce((sum, s) => sum + s.losses, 0);
  const games = wins + losses;

  // 첫 상세가 오기 전에는 자리를 잡아 두어 아래 목록이 밀리지 않게 한다
  if (games === 0) return loading ? <RecentSummarySkeleton /> : null;

  const wr = winRate(wins, losses);
  const top = stats.slice(0, TOP_CHAMPIONS);
  const scope = queueLabel ? `${queueLabel} 최근 ${games}판` : `최근 ${games}판`;

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityLabel={`${scope} ${wins}승 ${losses}패, 승률 ${wr}%. 주 챔피언 ${top
        .map((s) => `${championName(s.championId, s.championName)} ${s.games}판`)
        .join(', ')}`}
    >
      <View style={styles.record}>
        <Text variant="micro" color="textMuted" numberOfLines={1}>
          {scope}
          {loading ? ' · 집계 중' : ''}
        </Text>
        <View style={styles.recordLine}>
          <Text variant="h2" tabular color="win">
            {wins}승
          </Text>
          <Text variant="h2" tabular color="loss">
            {losses}패
          </Text>
          <Text variant="bodyStrong" color="textSecondary" tabular>
            {wr}%
          </Text>
        </View>
        <View style={[styles.barTrack, { backgroundColor: colors.surfaceSunken }]}>
          <View style={{ flex: wins || 0.001, backgroundColor: colors.win }} />
          <View style={{ flex: losses || 0.001, backgroundColor: colors.loss }} />
        </View>
      </View>

      <View style={styles.champs}>
        {top.map((s) => (
          <View key={s.championName} style={styles.champ}>
            <ChampionIcon championName={s.championName} size={30} />
            <Text variant="micro" color="textMuted" tabular>
              {s.winRate}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function RecentSummarySkeleton() {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap} accessible accessibilityLabel="최근 전적 집계 중">
      <View style={styles.record}>
        <View style={[styles.box, { width: 72, height: 14, backgroundColor: colors.surfaceSunken }]} />
        <View style={[styles.box, { width: 120, height: 26, backgroundColor: colors.surfaceSunken }]} />
        <View style={[styles.box, { width: 128, height: 4, backgroundColor: colors.surfaceSunken }]} />
      </View>
      <View style={styles.champs}>
        {Array.from({ length: TOP_CHAMPIONS }, (_, i) => (
          <View key={i} style={styles.champ}>
            <View style={[styles.box, { width: 32, height: 32, backgroundColor: colors.surfaceSunken }]} />
            <View style={[styles.box, { width: 32, height: 14, backgroundColor: colors.surfaceSunken }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  record: { flex: 1, gap: 3 },
  recordLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    flexWrap: 'wrap',
  },
  barTrack: {
    flexDirection: 'row',
    height: 4,
    width: 128,
    maxWidth: '100%',
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  champs: { flexDirection: 'row', gap: spacing.sm + 2 },
  champ: { alignItems: 'center', gap: 3 },
  box: { borderRadius: radii.sm },
});
