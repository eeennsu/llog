import { Feather } from '@expo/vector-icons';
import { Pressable, View, StyleSheet } from 'react-native';

import { isRetryable } from '@/api/client';
import { BadgeList } from '@/components/BadgeList';
import { ChampionIcon } from '@/components/ChampionIcon';
import { Divider } from '@/components/ui/Divider';
import { ItemSlots } from '@/components/ItemSlots';
import { SpellRunes } from '@/components/SpellRunes';
import { Text } from '@/components/ui/Text';
import { useMatch } from '@/hooks/riot';
import { useChampionName } from '@/hooks/useStaticData';
import { computeMatchBadges } from '@/lib/badges';
import { goToMatch } from '@/lib/nav';
import {
  csPerMin,
  formatDuration,
  formatKda,
  isRemake,
  outcomeLabel,
  queueName,
  timeAgo,
  totalCs,
} from '@/lib/lol';
import { outcomeColors, radii, spacing, touchTarget, useTheme } from '@/theme';

export type GroupPosition = 'first' | 'middle' | 'last' | 'only';

function groupRadiusStyle(position: GroupPosition) {
  const top = position === 'first' || position === 'only' ? radii.lg : 0;
  const bottom = position === 'last' || position === 'only' ? radii.lg : 0;
  return {
    borderTopLeftRadius: top,
    borderTopRightRadius: top,
    borderBottomLeftRadius: bottom,
    borderBottomRightRadius: bottom,
  };
}

export function MatchRow({
  matchId,
  puuid,
  now,
  position = 'only',
}: {
  matchId: string;
  puuid: string;
  now: number;
  position?: GroupPosition;
}) {
  const { colors } = useTheme();
  const { data, isLoading, isError, error, refetch } = useMatch(matchId);
  const championName = useChampionName();
  const showDivider = position === 'first' || position === 'middle';

  if (isLoading) return <MatchRowSkeleton position={position} />;
  if (isError || !data) {
    return (
      <MatchRowError
        position={position}
        onRetry={isRetryable(error) ? () => refetch() : undefined}
      />
    );
  }

  const me = data.info.participants.find((p) => p.puuid === puuid);
  if (!me) return null;

  const remake = isRemake(data.info.gameDuration);
  const oc = outcomeColors(me.win, remake, colors);
  const cs = totalCs(me);
  const cspm = csPerMin(cs, data.info.gameDuration);
  const badges = computeMatchBadges(data)[puuid] ?? [];
  const queue = queueName(data.info.queueId);
  const ago = timeAgo(data.info.gameStartTimestamp, now);
  const duration = formatDuration(data.info.gameDuration);
  const result = outcomeLabel(me.win, remake);
  const shortResult = remake ? '무' : me.win ? '승' : '패';

  const a11yLabel = [
    `${queue} ${result}`,
    championName(me.championId, me.championName),
    `${me.kills}킬 ${me.deaths}데스 ${me.assists}어시스트`,
    badges.length ? badges.map((b) => b.label).join(', ') : null,
    ago,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View style={[{ backgroundColor: colors.surface }, groupRadiusStyle(position), styles.clip]}>
      <Pressable
        onPress={() => goToMatch(matchId, puuid)}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityHint="매치 상세 보기"
        style={({ pressed }) => [
          styles.row,
          pressed && { backgroundColor: colors.hover },
        ]}
      >
        <View style={styles.main}>
          {/* 좌측 끝 색 띠 대신 독립된 컴팩트 승/패 스탬프 */}
          <View style={[styles.stamp, { backgroundColor: oc.surface }]}>
            <Text variant="caption" color={oc.main} style={styles.stampText}>
              {shortResult}
            </Text>
          </View>

          <ChampionIcon championName={me.championName} size={44} level={me.champLevel} />

          <View style={styles.center}>
            <Text variant="micro" color="textMuted" numberOfLines={1} tabular style={styles.metaText}>
              {queue} · {ago} · {duration}
            </Text>
            <View style={styles.kdaLine}>
              <Text variant="h2" tabular style={styles.kdaText}>
                {me.kills}/<Text variant="h2" color="loss" style={styles.kdaText}>{me.deaths}</Text>/{me.assists}
              </Text>
              <Text variant="caption" color="textSecondary" tabular style={styles.ratioText}>
                {formatKda(me.kills, me.deaths, me.assists)}
              </Text>
            </View>
          </View>

          <BadgeList badges={badges} align="right" />
        </View>

        <View style={styles.bottom}>
          <View style={styles.loadout}>
            <SpellRunes p={me} size={18} compact />
            <View style={{ width: 4 }} />
            <ItemSlots p={me} size={20} />
          </View>
          <Text variant="micro" color="textMuted" tabular style={styles.csText}>
            CS {cs} ({cspm.toFixed(1)})
          </Text>
        </View>
      </Pressable>
      {showDivider ? <Divider inset={spacing.md} /> : null}
    </View>
  );
}

function MatchRowError({
  onRetry,
  position,
}: {
  onRetry?: () => void;
  position: GroupPosition;
}) {
  const { colors } = useTheme();
  const showDivider = position === 'first' || position === 'middle';
  return (
    <View style={[{ backgroundColor: colors.surface }, groupRadiusStyle(position), styles.clip]}>
      <Pressable
        onPress={onRetry}
        accessibilityRole={onRetry ? 'button' : undefined}
        accessibilityLabel={
          onRetry ? '이 전적을 불러오지 못했습니다. 다시 시도' : '이 전적을 불러오지 못했습니다'
        }
        style={({ pressed }) => [
          styles.row,
          styles.error,
          pressed && onRetry && { backgroundColor: colors.hover },
        ]}
      >
        <Text variant="caption" color="textSecondary">
          이 전적을 불러오지 못했습니다
        </Text>
        {onRetry ? (
          <View style={styles.retry}>
            <Feather name="rotate-cw" size={14} color={colors.primary} />
            <Text variant="caption" color="primary" style={{ fontWeight: '700' }}>
              다시 시도
            </Text>
          </View>
        ) : null}
      </Pressable>
      {showDivider ? <Divider inset={spacing.md} /> : null}
    </View>
  );
}

/** 실제 행과 같은 2줄 구조 — 로드 후 높이가 튀지 않게 */
export function MatchRowSkeleton({ position = 'only' }: { position?: GroupPosition }) {
  const { colors } = useTheme();
  const showDivider = position === 'first' || position === 'middle';
  return (
    <View
      style={[{ backgroundColor: colors.surface }, groupRadiusStyle(position), styles.clip]}
      accessible
      accessibilityLabel="전적 불러오는 중"
    >
      <View style={styles.row}>
        <View style={styles.main}>
          <View style={[styles.stamp, { backgroundColor: colors.surfaceSunken }]} />
          <View style={[styles.box, { width: 44, height: 44, borderRadius: radii.md, backgroundColor: colors.surfaceSunken }]} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={[styles.box, { width: 132, height: 11, backgroundColor: colors.surfaceSunken }]} />
            <View style={[styles.box, { width: 96, height: 18, backgroundColor: colors.surfaceSunken }]} />
          </View>
          <View style={[styles.box, { width: 44, height: 18, backgroundColor: colors.surfaceSunken }]} />
        </View>
        <View style={styles.bottom}>
          <View style={[styles.box, { width: 188, height: 20, backgroundColor: colors.surfaceSunken }]} />
          <View style={[styles.box, { width: 68, height: 11, backgroundColor: colors.surfaceSunken }]} />
        </View>
      </View>
      {showDivider ? <Divider inset={spacing.md} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: 'hidden',
  },
  row: {
    paddingVertical: spacing.md + 1,
    paddingHorizontal: spacing.md + 2,
    gap: 9,
  },
  error: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  retry: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stamp: {
    width: 24,
    height: 44,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stampText: {
    fontWeight: '800',
  },
  center: {
    flex: 1,
    gap: 2,
  },
  metaText: {
    fontWeight: '500',
  },
  kdaLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
  },
  kdaText: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '800',
  },
  ratioText: {
    fontWeight: '600',
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 34,
  },
  loadout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  csText: {
    fontWeight: '500',
  },
  box: {
    borderRadius: radii.sm,
  },
});
