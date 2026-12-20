import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiKeyCard } from '@/components/ApiKeyCard';
import { ProfileAvatar } from '@/components/ProfileAvatar';
import { SearchBar } from '@/components/SearchBar';
import { SummonerRow } from '@/components/SummonerRow';
import { Card } from '@/components/ui/Card';
import { Divider } from '@/components/ui/Divider';
import { EmptyState } from '@/components/ui/States';
import { Text } from '@/components/ui/Text';
import { parseRiotId } from '@/lib/lol';
import { goToSummoner } from '@/lib/nav';
import { SummonerRef, summonerKey, useAppStore } from '@/store/useAppStore';
import { radii, spacing, touchTarget, useTheme } from '@/theme';

/** 태그 없이 입력했을 때 제안하는 KR 서버 기본 태그 */
const DEFAULT_TAG = 'KR1';

export default function HomeScreen() {
  const { colors } = useTheme();
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [editingKey, setEditingKey] = useState(false);
  // 화면에 돌아올 때마다 검색창을 새로 마운트 → 이전 입력 비우고 자동 포커스 (연속 조회용)
  const [searchKey, setSearchKey] = useState(0);

  const apiKey = useAppStore((s) => s.apiKey);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const favorites = useAppStore((s) => s.favorites);
  const removeRecent = useAppStore((s) => s.removeRecent);
  const clearRecent = useAppStore((s) => s.clearRecent);
  const toggleFavorite = useAppStore((s) => s.toggleFavorite);
  const isFavorite = useAppStore((s) => s.isFavorite);

  useFocusEffect(
    useCallback(() => {
      setSearchKey((k) => k + 1);
      setQuery('');
      setError(null);
      setSuggestion(null);
    }, []),
  );

  const handleSubmit = (raw: string) => {
    const parsed = parseRiotId(raw);
    if (!parsed) {
      const name = raw.trim();
      if (name && !name.includes('#')) {
        setError('태그(#)가 빠졌어요.');
        setSuggestion(`${name}#${DEFAULT_TAG}`);
      } else {
        setError('소환사명#태그 형식으로 입력해 주세요. (예: 소환사명#KR1)');
        setSuggestion(null);
      }
      return;
    }
    setError(null);
    setSuggestion(null);
    goToSummoner(parsed.gameName, parsed.tagLine);
  };

  // 입력 중에는 최근검색·즐겨찾기를 입력값으로 걸러 바로 고를 수 있게 한다
  const q = query.trim().toLowerCase();
  const matches = (item: SummonerRef) => !q || summonerKey(item.gameName, item.tagLine).includes(q);
  const shownFavorites = favorites.filter(matches);
  const shownRecents = recentSearches.filter(matches);
  const hasLists = favorites.length > 0 || recentSearches.length > 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brand}>
          <View style={styles.brandRow}>
            <Text variant="display" accessibilityRole="header">
              LLog
            </Text>
            {apiKey ? (
              <Pressable
                onPress={() => setEditingKey((v) => !v)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="API 키 활성 상태, 키 변경 열기"
                style={({ pressed }) => [
                  styles.statusChip,
                  { backgroundColor: pressed ? colors.hover : colors.surface },
                ]}
              >
                <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
                <Text variant="caption" color="textSecondary" style={styles.statusText}>
                  API 키 활성
                </Text>
              </Pressable>
            ) : null}
          </View>
          <Text variant="body" color="textMuted" style={{ marginTop: 2 }}>
            한국(KR) 서버 Riot ID 빠른 조회
          </Text>
        </View>

        <View>
          <SearchBar
            key={searchKey}
            autoFocus={false}
            onSubmit={handleSubmit}
            onChangeText={(v) => {
              setQuery(v);
              if (error) {
                setError(null);
                setSuggestion(null);
              }
            }}
            error={error}
          />
          {suggestion ? (
            <Pressable
              onPress={() => handleSubmit(suggestion)}
              accessibilityRole="button"
              accessibilityLabel={`${suggestion}로 검색`}
              style={({ pressed }) => [
                styles.suggestion,
                { backgroundColor: pressed ? colors.hover : colors.surface },
              ]}
            >
              <Text variant="caption" color="textSecondary">
                <Text variant="caption" color="primary" style={{ fontWeight: '700' }}>
                  {suggestion}
                </Text>
                로 바로 검색
              </Text>
            </Pressable>
          ) : null}
        </View>

        {!apiKey ? (
          <ApiKeyCard editing={editingKey} onEditingChange={setEditingKey} />
        ) : null}

        {shownFavorites.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader title="즐겨찾기" meta={`${shownFavorites.length}`} />
            <View style={styles.favGrid}>
              {shownFavorites.map((item) => {
                const key = summonerKey(item.gameName, item.tagLine);
                return (
                  <View
                    key={key}
                    style={[styles.favCard, { backgroundColor: colors.surface }]}
                  >
                    <Pressable
                      onPress={() => goToSummoner(item.gameName, item.tagLine)}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.gameName}#${item.tagLine} 전적 보기`}
                      style={({ pressed }) => [
                        styles.favMain,
                        pressed && { backgroundColor: colors.hover },
                      ]}
                    >
                      <ProfileAvatar iconId={item.profileIconId} size={42} />
                      <View style={styles.favInfo}>
                        <Text variant="title" numberOfLines={1} style={styles.favName}>
                          {item.gameName}
                        </Text>
                        <Text variant="caption" color="textMuted" numberOfLines={1} tabular>
                          #{item.tagLine}
                          {item.summonerLevel !== undefined ? ` · Lv. ${item.summonerLevel}` : ''}
                        </Text>
                      </View>
                    </Pressable>
                    <Pressable
                      onPress={() => toggleFavorite(item)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.gameName}#${item.tagLine} 즐겨찾기 해제`}
                      accessibilityState={{ selected: true }}
                      style={({ pressed }) => [
                        styles.favStarHit,
                        pressed && { backgroundColor: colors.hover },
                      ]}
                    >
                      <Feather name="star" size={16} color={colors.highlight} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        ) : null}

        {shownRecents.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader
              title="최근 검색"
              actionLabel={recentSearches.length > 0 && !q ? '전체 삭제' : undefined}
              onAction={clearRecent}
            />
            <Card padded={false}>
              {shownRecents.map((item, idx) => (
                <View key={summonerKey(item.gameName, item.tagLine)}>
                  <SummonerRow
                    item={item}
                    favorite={isFavorite(item.gameName, item.tagLine)}
                    onToggleFavorite={() => toggleFavorite(item)}
                    onRemove={() => removeRecent(summonerKey(item.gameName, item.tagLine))}
                    onPress={() => goToSummoner(item.gameName, item.tagLine)}
                  />
                  {idx < shownRecents.length - 1 ? <Divider inset={spacing.lg} /> : null}
                </View>
              ))}
            </Card>
          </View>
        ) : null}

        {!hasLists ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              icon="search"
              title="소환사를 검색해 보세요"
              description={'Riot ID(소환사명#태그)를 입력하면\n프로필과 최근 전적을 바로 볼 수 있어요.'}
            />
          </View>
        ) : null}

        {apiKey ? (
          <ApiKeyCard editing={editingKey} onEditingChange={setEditingKey} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({
  title,
  meta,
  actionLabel,
  onAction,
}: {
  title: string;
  meta?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text variant="caption" color="textSecondary" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      {meta ? (
        <Text variant="caption" color="textMuted" tabular>
          {meta}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
        >
          <Text variant="caption" color="textMuted">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.huge,
    gap: spacing.lg + 2,
  },
  brand: { paddingTop: spacing.xs },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontWeight: '600',
  },
  suggestion: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    minHeight: touchTarget - 8,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  section: { gap: spacing.sm + 2 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    fontWeight: '700',
  },
  favGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
  },
  favCard: {
    width: '48.4%',
    flexGrow: 1,
    borderRadius: radii.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  favMain: {
    padding: spacing.md + 2,
    gap: spacing.sm + 2,
  },
  favStarHit: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favInfo: {
    gap: 2,
  },
  favName: {
    fontSize: 15,
    lineHeight: 20,
  },
  emptyWrap: { paddingVertical: spacing.xxl },
});
