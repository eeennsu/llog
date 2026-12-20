import { Feather } from '@expo/vector-icons';
import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { queryClient } from '@/lib/queryClient';
import { useAppStore } from '@/store/useAppStore';
import { radii, spacing, touchTarget, typography, useTheme } from '@/theme';

/**
 * AsyncStorage 복원 전에는 "키 없음" 카드가 깜빡이므로 복원 완료를 기다린다.
 * useSyncExternalStore로 구독과 현재 값 읽기를 원자적으로 묶어 첫 렌더~구독 사이의 레이스를 막는다.
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useAppStore.persist.onFinishHydration(onChange),
    () => useAppStore.persist.hasHydrated(),
    () => false,
  );
}

/**
 * Riot API 키 입력. 개인 빌드라 키를 기기에 두고, 만료되면 여기서 갈아끼운다.
 * 키가 있으면 하단 그룹 행으로 접히고, 없으면 입력 시트가 펼쳐진 채로 시작한다.
 */
export function ApiKeyCard({
  editing: controlledEditing,
  onEditingChange,
}: {
  editing?: boolean;
  onEditingChange?: (next: boolean) => void;
}) {
  const { colors } = useTheme();
  const hydrated = useHydrated();
  const apiKey = useAppStore((s) => s.apiKey);
  const setApiKey = useAppStore((s) => s.setApiKey);
  const [internalEditing, setInternalEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);

  const editing = controlledEditing ?? internalEditing;
  const setEditing = onEditingChange ?? setInternalEditing;

  if (!hydrated) return null;

  const open = editing || !apiKey;

  const save = () => {
    const next = draft.trim();
    if (!next) return;
    setApiKey(next);
    setDraft('');
    setEditing(false);
    // 키 없이 실패해 캐시에 남은 에러를 지워 바로 다시 조회되게 한다
    queryClient.invalidateQueries();
  };

  if (!open) {
    return (
      <Pressable
        onPress={() => setEditing(true)}
        accessibilityRole="button"
        accessibilityLabel="Riot API 키 관리 및 변경"
        style={({ pressed }) => [
          styles.collapsed,
          { backgroundColor: pressed ? colors.hover : colors.surface },
        ]}
      >
        <View style={styles.collapsedLeft}>
          <Feather name="key" size={16} color={colors.textSecondary} />
          <Text variant="bodyStrong" color="text">
            Riot API 키 관리
          </Text>
        </View>
        <Text variant="caption" color="textMuted">
          변경
        </Text>
      </Pressable>
    );
  }

  const canSave = !!draft.trim();

  return (
    <Card>
      <View style={styles.expandedHead}>
        <Text variant="title">Riot API 키</Text>
        {apiKey ? (
          <Text variant="micro" color="success">
            등록됨
          </Text>
        ) : (
          <Text variant="micro" color="loss">
            등록 필요
          </Text>
        )}
      </View>
      <Text variant="caption" color="textSecondary" style={{ marginTop: spacing.xs }}>
        {'developer.riotgames.com에서 발급한 키를 붙여넣으세요.\n개발용 키는 24시간마다 만료되며, 여기서 교체합니다.'}
      </Text>

      <View
        style={[
          styles.inputRow,
          {
            backgroundColor: colors.surfaceSunken,
            borderColor: focused ? colors.primaryBorder : colors.transparent,
          },
        ]}
      >
        <TextInput
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={save}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="RGAPI-..."
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Riot API 키"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          style={[styles.input, { color: colors.text }]}
          selectionColor={colors.primary}
        />
      </View>

      <View style={styles.actions}>
        {apiKey ? (
          <Pressable
            onPress={() => {
              setDraft('');
              setEditing(false);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondary,
              pressed && { backgroundColor: colors.hover },
            ]}
          >
            <Text variant="bodyStrong" color="textSecondary">
              취소
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={save}
          disabled={!canSave}
          accessibilityRole="button"
          accessibilityLabel="API 키 저장"
          style={({ pressed }) => [
            styles.primary,
            { backgroundColor: canSave ? colors.primary : colors.chipBg },
            pressed && canSave ? { opacity: 0.85 } : null,
          ]}
        >
          <Text variant="bodyStrong" color={canSave ? 'onPrimary' : 'textDisabled'}>
            저장
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  collapsed: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget + 4,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.lg,
  },
  collapsedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  expandedHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputRow: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  input: {
    fontSize: typography.body.fontSize,
    paddingVertical: spacing.md,
    paddingHorizontal: 0,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  secondary: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  primary: {
    minHeight: touchTarget,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    borderRadius: radii.md,
  },
});
