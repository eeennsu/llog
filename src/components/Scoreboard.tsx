import { Pressable, View, StyleSheet } from 'react-native';

import { ChampionIcon } from '@/components/ChampionIcon';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { ItemSlots } from '@/components/ItemSlots';
import { Text } from '@/components/ui/Text';
import { useChampionName } from '@/hooks/useStaticData';
import { Badge } from '@/lib/badges';
import { goToSummoner } from '@/lib/nav';
import { outcomeLabel, positionLabel, totalCs } from '@/lib/lol';
import { ParticipantDto, TeamDto } from '@/types/riot';
import { outcomeColors, spacing, useTheme } from '@/theme';

export function TeamScoreboard({
  team,
  participants,
  mePuuid,
  maxDamage,
  sideLabel,
  badges,
  remake = false,
}: {
  team: TeamDto;
  participants: ParticipantDto[];
  mePuuid: string;
  maxDamage: number;
  sideLabel: string;
  /** puuid → 뱃지 (computeMatchBadges 결과) */
  badges: Record<string, Badge[]>;
  /** 다시하기 게임이면 승패색 대신 중립 */
  remake?: boolean;
}) {
  const { colors } = useTheme();
  const oc = outcomeColors(team.win, remake, colors);
  const obj = team.objectives;

  return (
    <View style={styles.team}>
      <View style={styles.teamHeader}>
        <Text variant="bodyStrong" color={oc.main}>
          {sideLabel} {outcomeLabel(team.win, remake)}
        </Text>
        <Text variant="micro" color="textMuted" tabular>
          {obj.champion.kills}킬 · 용 {obj.dragon.kills} · 바론 {obj.baron.kills} · 타워{' '}
          {obj.tower.kills}
        </Text>
      </View>

      <Card padded={false}>
        {participants.map((p, idx) => (
          <ScoreboardRow
            key={p.puuid}
            p={p}
            me={p.puuid === mePuuid}
            teamColor={oc.main}
            maxDamage={maxDamage}
            badges={badges[p.puuid] ?? []}
            showDivider={idx < participants.length - 1}
          />
        ))}
      </Card>
    </View>
  );
}

function ScoreboardRow({
  p,
  me,
  teamColor,
  maxDamage,
  badges,
  showDivider,
}: {
  p: ParticipantDto;
  me: boolean;
  teamColor: string;
  maxDamage: number;
  badges: Badge[];
  showDivider: boolean;
}) {
  const { colors } = useTheme();
  const championName = useChampionName();
  const cs = totalCs(p);
  const dmgPct = maxDamage > 0 ? Math.round((p.totalDamageDealtToChampions / maxDamage) * 100) : 0;
  const name = p.riotIdGameName || p.summonerName || '';
  // 본인 행은 이미 보고 있는 소환사이므로 이동하지 않는다
  const canOpen = !me && !!p.riotIdGameName && !!p.riotIdTagline;
  const topBadge = badges.find((b) => b.highlight) ?? badges[0];
  const pos = positionLabel(p.teamPosition);

  return (
    <View>
      <Pressable
        onPress={canOpen ? () => goToSummoner(p.riotIdGameName!, p.riotIdTagline!) : undefined}
        accessibilityRole={canOpen ? 'button' : undefined}
        accessibilityLabel={`${name}, ${championName(p.championId, p.championName)}, ${p.kills}킬 ${p.deaths}데스 ${p.assists}어시스트${
          badges.length ? `, ${badges.map((b) => b.label).join(', ')}` : ''
        }`}
        accessibilityHint={canOpen ? '소환사 전적 보기' : undefined}
        style={({ pressed }) => [
          styles.row,
          me && { backgroundColor: colors.highlightSurface },
          pressed && canOpen && { backgroundColor: colors.hover },
        ]}
      >
        <ChampionIcon championName={p.championName} size={38} level={p.champLevel} />

        <View style={styles.rowCenter}>
          <View style={styles.nameLine}>
            <Text
              variant="bodyStrong"
              color={me ? 'highlight' : 'text'}
              numberOfLines={1}
              style={styles.nameText}
            >
              {name}
            </Text>
            {pos ? (
              <Text variant="micro" color="textMuted" style={styles.posText}>
                {pos}
              </Text>
            ) : null}
            {topBadge ? (
              <Text
                variant="micro"
                color={topBadge.highlight ? 'highlight' : 'textSecondary'}
                style={styles.badgeInline}
                numberOfLines={1}
              >
                · {topBadge.label}
              </Text>
            ) : null}
          </View>

          <Text variant="caption" color="textSecondary" tabular style={styles.kdaLine}>
            {p.kills}/<Text variant="caption" color="loss" style={{ fontWeight: '700' }}>{p.deaths}</Text>/{p.assists} · CS {cs}
          </Text>

          <ItemSlots p={p} size={18} />
        </View>

        <View style={styles.rowRight}>
          <Text variant="micro" color="text" tabular style={styles.dmgValue}>
            {p.totalDamageDealtToChampions.toLocaleString()}
          </Text>
          <View style={[styles.dmgTrack, { backgroundColor: colors.surfaceSunken }]}>
            <View
              style={[
                styles.dmgFill,
                {
                  width: `${dmgPct}%`,
                  backgroundColor: me ? colors.highlight : teamColor,
                },
              ]}
            />
          </View>
        </View>
      </Pressable>
      {showDivider ? <Divider inset={spacing.md} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  team: { gap: spacing.sm },
  teamHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: spacing.md,
  },
  rowCenter: { flex: 1, gap: 3 },
  nameLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
    flexWrap: 'nowrap',
  },
  nameText: {
    fontSize: 13,
    lineHeight: 17,
    flexShrink: 1,
  },
  posText: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '500',
  },
  badgeInline: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '700',
    flexShrink: 0,
  },
  kdaLine: {
    fontWeight: '600',
  },
  rowRight: {
    width: 72,
    alignItems: 'flex-end',
    gap: 4,
  },
  dmgValue: {
    fontWeight: '700',
  },
  dmgTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  dmgFill: {
    height: '100%',
    borderRadius: 2,
  },
});
