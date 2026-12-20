import { View, StyleSheet } from 'react-native';

import { ChampionIcon } from '@/components/ChampionIcon';
import { Divider } from '@/components/ui/Divider';
import { Text } from '@/components/ui/Text';
import { useChampionName } from '@/hooks/useStaticData';
import { formatKda } from '@/lib/lol';
import { ChampionStat } from '@/lib/stats';
import { spacing, useTheme } from '@/theme';

/** 챔피언 1행 (인셋 그룹 시트 내부): 아이콘 + 이름/게임수 + 얇은 승패 바 + 승률/KDA/CS */
export function ChampionStatRow({
  stat,
  showDivider = false,
}: {
  stat: ChampionStat;
  showDivider?: boolean;
}) {
  const { colors } = useTheme();
  const championName = useChampionName();
  const winFlex = stat.games > 0 ? stat.wins / stat.games : 0;

  return (
    <View>
      <View style={styles.row}>
        <ChampionIcon championName={stat.championName} size={40} />

        <View style={styles.center}>
          <Text variant="bodyStrong" numberOfLines={1}>
            {championName(stat.championId, stat.championName)}
          </Text>
          <Text variant="micro" color="textMuted" tabular>
            {stat.games}경기 · CS {stat.csAvg.toFixed(1)}
          </Text>
          <View style={[styles.bar, { backgroundColor: colors.surfaceSunken }]}>
            <View style={{ flex: winFlex || 0.001, backgroundColor: colors.win }} />
            <View style={{ flex: 1 - winFlex || 0.001, backgroundColor: colors.loss }} />
          </View>
        </View>

        <View style={styles.right}>
          <Text variant="bodyStrong" color="text" tabular>
            {formatKda(stat.kills, stat.deaths, stat.assists)}
          </Text>
          <Text variant="micro" color="textSecondary" tabular>
            {stat.winRate}% ({stat.wins}승 {stat.losses}패)
          </Text>
        </View>
      </View>
      {showDivider ? <Divider inset={spacing.lg} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  center: { flex: 1, gap: 3 },
  right: { alignItems: 'flex-end', gap: 2 },
  bar: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
});
