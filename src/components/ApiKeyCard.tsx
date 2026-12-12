import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { queryClient } from '@/lib/queryClient';
import { useAppStore } from '@/store/useAppStore';
import { colors, radii, spacing, touchTarget, typography } from '@/theme';

/** AsyncStorage 복원 전에는 "키 없음" 카드가 깜빡이므로 복원 완료를 기다린다 */
function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(() => useAppStore.persist.hasHydrated());
  useEffect(() => useAppStore.persist.onFinishHydration(() => setHydrated(true)), []);
  return hydrated;
}

/**
 * Riot API 키 입력. 개인 빌드라 키를 기기에 두고, 만료되면 여기서 갈아끼운다.
 * 키가 있으면 한 줄로 접히고, 없으면 입력창이 펼쳐진 채로 시작한다.
 */
export function ApiKeyCard() {
  const hydrated = useHydrated();
  const apiKey = useAppStore((s) => s.apiKey);
  const setApiKey = useAppStore((s) => s.setApiKey);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [focused, setFocused] = useState(false);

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
        accessibilityLabel="Riot API 키 변경"
        style={({ pressed }) => [styles.collapsed, pressed && { backgroundColor: colors.hover }]}
      >
        <Feather name="key" size={13} color={colors.textMuted} />
        <Text variant="caption" color="textMuted">
          API 키 등록됨 · 변경
        </Text>
      </Pressable>
    );
  }

  return (
    <Card>
      <Text variant="title">Riot API 키</Text>
      <Text variant="caption" color="textSecondary" style={{ marginTop: spacing.xs }}>
        developer.riotgames.com 에서 발급한 키를 붙여넣어 주세요. 개발용 키는 24시간마다
        만료되며, 만료되면 여기서 새 키로 바꾸면 됩니다.
      </Text>

      <View
        style={[
          styles.inputRow,
          { borderColor: focused ? colors.primaryBorder : colors.border },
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
          style={styles.input}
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
            style={({ pressed }) => [styles.secondary, pressed && { backgroundColor: colors.hover }]}
          >
            <Text variant="caption" color="textSecondary">
              취소
            </Text>
          </Pressable>
        ) : null}
        <Pressable
          onPress={save}
          disabled={!draft.trim()}
          accessibilityRole="button"
          accessibilityLabel="API 키 저장"
          style={({ pressed }) => [
            styles.primary,
            !draft.trim() && styles.primaryDisabled,
            pressed && draft.trim() ? { opacity: 0.85 } : null,
          ]}
        >
          <Text variant="caption" color={draft.trim() ? 'onPrimary' : 'textDisabled'}>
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
    alignSelf: 'flex-start',
    gap: spacing.xs,
    minHeight: touchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
  },
  inputRow: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.surfaceSunken,
  },
  input: {
    color: colors.text,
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
    backgroundColor: colors.primary,
  },
  primaryDisabled: {
    backgroundColor: colors.surfaceElevated,
  },
});
