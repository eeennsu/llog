import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, TextInput, View, StyleSheet } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { radii, spacing, touchTarget, typography, useTheme } from '@/theme';

export function SearchBar({
  onSubmit,
  onChangeText,
  error,
  autoFocus,
}: {
  onSubmit: (raw: string) => void;
  /** 입력 중 값 (최근검색 필터 등) */
  onChangeText?: (value: string) => void;
  error?: string | null;
  autoFocus?: boolean;
}) {
  const { colors } = useTheme();
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

  const change = (next: string) => {
    setValue(next);
    onChangeText?.(next);
  };

  const submit = () => {
    if (value.trim()) onSubmit(value);
  };

  const hasText = value.trim().length > 0;

  return (
    <Card style={styles.card}>
      <View
        style={[
          styles.bar,
          {
            backgroundColor: colors.surfaceSunken,
            borderColor: focused ? colors.primaryBorder : colors.transparent,
          },
        ]}
      >
        <Feather
          name="search"
          size={18}
          color={focused ? colors.primary : colors.textSecondary}
        />
        <TextInput
          value={value}
          onChangeText={change}
          onSubmitEditing={submit}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="소환사명#태그"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Riot ID 검색"
          accessibilityHint="소환사명#태그 형식으로 입력"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
          returnKeyType="search"
          style={[styles.input, { color: colors.text }]}
          selectionColor={colors.primary}
        />
        {value.length > 0 ? (
          <Pressable
            onPress={() => change('')}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="입력 지우기"
            style={styles.clearBtn}
          >
            <Feather name="x" size={16} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.footer}>
        {error ? (
          <Text
            variant="caption"
            color="loss"
            accessibilityLiveRegion="polite"
            style={{ flex: 1 }}
          >
            {error}
          </Text>
        ) : (
          <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
            예: 협곡의별#KR1
          </Text>
        )}

        <Pressable
          onPress={submit}
          disabled={!hasText}
          accessibilityRole="button"
          accessibilityLabel="전적 검색"
          style={({ pressed }) => [
            styles.submitBtn,
            { backgroundColor: hasText ? colors.primary : colors.chipBg },
            pressed && hasText ? { opacity: 0.85 } : null,
          ]}
        >
          <Text variant="caption" color={hasText ? 'onPrimary' : 'textDisabled'} style={styles.submitText}>
            전적 검색
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    fontSize: typography.title.fontSize,
    fontWeight: '500',
    paddingVertical: spacing.sm,
    paddingHorizontal: 0,
  },
  clearBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  submitBtn: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
  },
  submitText: {
    fontWeight: '700',
  },
});
